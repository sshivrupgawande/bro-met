

'use client';

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import PageHeader from '@/components/shared/PageHeader';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { collection, addDoc, doc, setDoc, getDoc } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff } from 'lucide-react';
import { Combobox } from '@/components/ui/combobox';

// Schemas
const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
  rememberMe: z.boolean().default(false),
});

const companyProfileSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.'),
  college: z.string().min(2, 'College is required.'),
  company: z.string().min(1, 'Please select a company.'),
  state: z.string().min(2, 'State is required.'),
  city: z.string().min(2, 'City is required.'),
});

const aspirantProfileSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.'),
  exam: z.string().min(1, 'Please select an exam.'),
  state: z.string().min(2, 'State is required.'),
  city: z.string().min(2, 'City is required.'),
  tuitionState: z.string().min(2, 'Tuition state is required.'),
  tuitionCity: z.string().min(2, 'Tuition city is required.'),
  tuitionName: z.string().min(2, 'Tuition name is required.'),
  description: z.string().optional(),
});

const turfProfileSchema = z.object({
  name: z.string().min(3, 'Your name must be at least 3 characters.'),
  sport: z.string().min(1, 'Please select a sport.'),
  city: z.string().min(2, 'City is required.'),
  location: z.string().min(2, 'Turf name is required.'),
  totalSlots: z.coerce.number().min(2, 'At least 2 players required.'),
  otherSport: z.string().optional(),
}).refine(data => data.sport !== 'Other' || (data.otherSport && data.otherSport.length >= 2), {
    message: 'Please specify the sport name (at least 2 characters).',
    path: ['otherSport'],
});

const signupSchema = z.object({
    email: z.string().email({ message: 'Invalid email address.' }),
    password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
    userType: z.enum(['student', 'aspirant', 'player'], {
        required_error: 'You need to select a user type.',
    }),
    profile: z.any(),
}).superRefine((data, ctx) => {
    if (data.userType === 'student') {
        const result = companyProfileSchema.safeParse(data.profile);
        if (!result.success) {
            result.error.errors.forEach(err => {
                ctx.addIssue({ ...err, path: ['profile', ...err.path] });
            })
        }
    } else if (data.userType === 'aspirant') {
        const result = aspirantProfileSchema.safeParse(data.profile);
        if (!result.success) {
            result.error.errors.forEach(err => {
                ctx.addIssue({ ...err, path: ['profile', ...err.path] });
            })
        }
    } else if (data.userType === 'player') {
        const result = turfProfileSchema.safeParse(data.profile);
        if (!result.success) {
             result.error.errors.forEach(err => {
                ctx.addIssue({ ...err, path: ['profile', ...err.path] });
            })
        }
    }
});


type LoginFormValues = z.infer<typeof loginSchema>;
type SignupFormValues = z.infer<typeof signupSchema>;

const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
    "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
    "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
].sort();

const citiesByState: Record<string, string[]> = {
    "Andhra Pradesh": ["Adoni", "Amaravati", "Anantapur", "Bhimavaram", "Chittoor", "Eluru", "Guntur", "Kadapa", "Kakinada", "Kurnool", "Machilipatnam", "Nandyal", "Nellore", "Ongole", "Proddatur", "Rajahmundry", "Srikakulam", "Tirupati", "Vijayawada", "Visakhapatnam", "Vizianagaram"].sort(),
    "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Tawang"].sort(),
    "Assam": ["Dhuburi", "Dibrugarh", "Dispur", "Guwahati", "Jorhat", "Nagaon", "Sivasagar", "Silchar", "Tezpur", "Tinsukia"].sort(),
    "Bihar": ["Arrah", "Begusarai", "Bettiah", "Bhagalpur", "Bihar Sharif", "Buxar", "Chapra", "Darbhanga", "Dehri", "Gaya", "Hajipur", "Jamalpur", "Jehanabad", "Katihar", "Kishanganj", "Motihari", "Munger", "Muzaffarpur", "Patna", "Purnia", "Saharsa", "Sasaram", "Sitamarhi", "Siwan"].sort(),
    "Chhattisgarh": ["Ambikapur", "Bhilai", "Bilaspur", "Durg", "Jagdalpur", "Korba", "Naya Raipur", "Raigarh", "Raipur", "Rajnandgaon"].sort(),
    "Goa": ["Mapusa", "Margao", "Mormugao", "Panaji", "Ponda", "Vasco da Gama"].sort(),
    "Gujarat": ["Ahmedabad", "Amreli", "Anand", "Bharuch", "Bhavnagar", "Bhuj", "Gandhidham", "Gandhinagar", "Godhra", "Jamnagar", "Junagadh", "Mehsana", "Morbi", "Nadiad", "Navsari", "Palanpur", "Patan", "Porbandar", "Rajkot", "Surat", "Surendranagar", "Vadodara", "Valsad", "Veraval"].sort(),
    "Haryana": ["Ambala", "Bhiwani", "Faridabad", "Gurugram", "Hisar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Thanesar", "Yamunanagar"].sort(),
    "Himachal Pradesh": ["Chamba", "Dalhousie", "Dharamshala", "Hamirpur", "Kangra", "Kullu", "Mandi", "Shimla", "Solan", "Una"].sort(),
    "Jharkhand": ["Adityapur", "Bokaro Steel City", "Chaibasa", "Deoghar", "Dhanbad", "Dumka", "Giridih", "Hazaribagh", "Jamshedpur", "Medininagar", "Phusro", "Ramgarh", "Ranchi", "Saunda"].sort(),
    "Karnataka": ["Ballari", "Belagavi", "Bengaluru", "Bhadravati", "Bidar", "Chitradurga", "Davanagere", "Gadag-Betageri", "Hassan", "Hospet", "Hubballi-Dharwad", "Kalaburagi", "Kolar", "Mandya", "Mangaluru", "Mysuru", "Raichur", "Robertsonpet", "Shivamogga", "Tumakuru", "Udupi", "Vijayapura"].sort(),
    "Kerala": ["Alappuzha", "Kochi", "Kollam", "Kottayam", "Kozhikode", "Palakkad", "Thiruvananthapuram", "Thrissur"].sort(),
    "Madhya Pradesh": ["Bhopal", "Burhanpur", "Chhindwara", "Damoh", "Dewas", "Guna", "Gwalior", "Hoshangabad", "Indore", "Jabalpur", "Katni", "Khandwa", "Mandsaur", "Morena", "Murwara", "Neemuch", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Shivpuri", "Ujjain", "Vidisha"].sort(),
    "Maharashtra": ["Achalpur", "Ahmednagar", "Akola", "Amravati", "Ambarnath", "Aurangabad", "Badlapur", "Barshi", "Beed", "Bhiwandi-Nizampur", "Bhusawal", "Chandrapur", "Dhule", "Gondia", "Hinganghat", "Ichalkaranji", "Jalgaon", "Jalna", "Kalyan-Dombivli", "Kolhapur", "Latur", "Malegaon", "Mira-Bhayandar", "Mumbai", "Nagpur", "Nanded-Waghala", "Nandurbar", "Nashik", "Navi Mumbai", "Osmanabad", "Panvel", "Parbhani", "Pimpri-Chinchwad", "Pune", "Sangli", "Satara", "Solapur", "Thane", "Udgir", "Ulhasnagar", "Vasai-Virar", "Wardha", "Yavatmal"].sort(),
    "Manipur": ["Imphal", "Thoubal"].sort(),
    "Meghalaya": ["Shillong", "Tura"].sort(),
    "Mizoram": ["Aizawl", "Lunglei"].sort(),
    "Nagaland": ["Dimapur", "Kohima", "Wokha"].sort(),
    "Odisha": ["Balasore", "Bargarh", "Baripada", "Berhampur", "Bhadrak", "Bhubaneswar", "Brahmapur", "Cuttack", "Puri", "Rourkela", "Sambalpur"].sort(),
    "Punjab": ["Amritsar", "Barnala", "Batala", "Bathinda", "Firozpur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Malerkotla", "Moga", "Mohali", "Pathankot", "Patiala", "Phagwara", "Sangrur"].sort(),
    "Rajasthan": ["Ajmer", "Alwar", "Banswara", "Baran", "Barmer", "Beawar", "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Dholpur", "Ganganagar", "Hanumangarh", "Jaipur", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Karauli", "Kishangarh", "Kota", "Nagaur", "Pali", "Sikar", "Tonk", "Udaipur"].sort(),
    "Sikkim": ["Gangtok", "Namchi"].sort(),
    "Tamil Nadu": ["Alandur", "Ambattur", "Avadi", "Chennai", "Coimbatore", "Dindigul", "Erode", "Hosur", "Kancheepuram", "Karur", "Kumbakonam", "Madurai", "Nagercoil", "Pallavaram", "Pudukkottai", "Rajapalayam", "Salem", "Tambaram", "Thanjavur", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tiruppur", "Tiruvottiyur", "Vellore"].sort(),
    "Telangana": ["Adilabad", "Hyderabad", "Karimnagar", "Khammam", "Mahbubnagar", "Nizamabad", "Ramagundam", "Secunderabad", "Warangal"].sort(),
    "Tripura": ["Agartala", "Dharmanagar", "Udaipur"].sort(),
    "Uttar Pradesh": ["Agra", "Aligarh", "Allahabad", "Amroha", "Bahadurgarh", "Bahraich", "Ballia", "Banda", "Bareilly", "Budaun", "Bulandshahr", "Etawah", "Faizabad", "Farrukhabad", "Fatehpur", "Firozabad", "Ghaziabad", "Gonda", "Gorakhpur", "Hapur", "Hardoi", "Hathras", "Jaunpur", "Jhansi", "Kanpur", "Lakhimpur", "Lalitpur", "Lucknow", "Mathura", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Noida", "Orai", "Pilibhit", "Rae Bareli", "Rampur", "Saharanpur", "Sambhal", "Shahjahanpur", "Sitapur", "Sultanpur", "Unnao", "Varanasi"].sort(),
    "Uttarakhand": ["Dehradun", "Haldwani", "Haridwar", "Kashipur", "Roorkee", "Rudrapur", "Rishikesh"].sort(),
    "West Bengal": ["Alipurduar", "Asansol", "Baharampur", "Bally", "Balurghat", "Bankura", "Baranagar", "Barasat", "Barrackpore", "Basirhat", "Bhatpara", "Bidhannagar", "Burdwan", "Chandannagar", "Cooch Behar", "Dankuni", "Darjeeling", "Durgapur", "English Bazar", "Habra", "Haldia", "Howrah", "Hugli-Chuchura", "Jalpaiguri", "Kamarhati", "Kanchrapara", "Kharagpur", "Kolkata", "Krishnanagar", "Kulti", "Madhyamgram", "Maheshtala", "Midnapore", "Nabadwip", "Naihati", "North Dumdum", "Panihati", "Purulia", "Raiganj", "Rajarhat", "Ranaghat", "Raniganj", "Santipur", "Serampore", "Siliguri", "South Dumdum", "Titagarh", "Uluberia", "Uttarpara Kotrung"].sort(),
    "Andaman and Nicobar Islands": ["Port Blair"].sort(),
    "Chandigarh": ["Chandigarh"].sort(),
    "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"].sort(),
    "Delhi": ["Delhi", "New Delhi"].sort(),
    "Jammu and Kashmir": ["Anantnag", "Jammu", "Srinagar", "Udhampur"].sort(),
    "Ladakh": ["Kargil", "Leh"].sort(),
    "Lakshadweep": ["Kavaratti"].sort(),
    "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"].sort(),
};

const tuitionsByCity: Record<string, string[]> = {
    "Delhi": [
        "99Notes IAS", "Aakash Institute", "ALS IAS Academy", "Allen", "Allen (online)", "Aspire IAS", "Avanti Fellows", "Bansal Classes", "Brilliant Tutorials", "BYJU’S IAS / BYJU’s Exam Prep", "Career Launcher (CL)", "Career Point", "Chanakya IAS Academy", "Classic IAS Academy", "CLAT Possible", "Core Academy", "D.J. IIT Physics Centre", "Dhyeya IAS", "Drishti IAS", "Elit Classes", "Elite IAS", "Excell Coaching", "FIITJEE", "FIRST IAS Institute", "KD Campus", "Khan Study Group (KSG)", "Knowledge Nation Law Centre (KNLC)", "Legal Edge", "Margshree Classes", "Motion IIT JEE / Motion Education", "Narayana IIT/PMT Academy", "Next IAS", "PACE Institute (IIT & NEET)", "Physics Wallah", "Plutus IAS Coaching", "Quantum Classes", "Rao IIT Academy", "Rau's IAS Study Circle", "Resonance", "Shri Ram IAS Study Centre", "Sriram IAS (SRIRAM’s IAS)", "Tutor Uncle", "Vajiram & Ravi", "Vajirao & Reddy Institute", "Vidyamandir Classes (VMC)", "Vimarsha IAS", "Vision IAS"
    ].sort(),
    "Kota": [
        "Aakash Institute – Kota", "Allen Career Institute (Sakaar branch)", "Allen Career Institute (Sankalp & Sabal)", "Bansal Classes", "Bansal Learning (NEET variant)", "Brilliant Tutorials", "Btrix Medical Classes", "CMI Edutech Pvt Ltd", "Career Institute of Commerce & Accounts (CICA)", "Career Point", "Career Point Gurukul Academy", "Core Academy", "D.J. IIT Physics Centre", "Elit Classes", "FIITJEE – Kota", "Maa Sharda Technical Institute", "Motion IIT JEE / Motion Education", "Narayana IIT Academy", "Physics Wallah – Kota (Vidyapeeth Center)", "Quantum Classes", "Rao IIT Academy", "Resonance Eduventures", "Sambhav Academy (NEET/AIIMS)", "Sigma Institute (Physics specialist)", "Tally Institute of Learning", "The GATE Academy", "TheHinduZone (NEET/IIT-JEE prep)", "Unacademy Kota Center", "Vibrant Academy"
    ].sort()
};


function toTitleCase(str: string) {
    return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());
}

function LoginPageContent() {
  const searchParams = useSearchParams();
  const action = searchParams.get('action');

  const [isLoginView, setIsLoginView] = useState(action !== 'signup');
  const [selectedUserType, setSelectedUserType] = useState<'student' | 'aspirant' | 'player' | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  useEffect(() => {
    setIsLoginView(action !== 'signup');
  }, [action]);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: '', password: '', userType: null, profile: {} },
  });
  
  const formStateValue = signupForm.watch('profile.state');
  const tuitionStateValue = signupForm.watch('profile.tuitionState');
  const tuitionCityValue = signupForm.watch('profile.tuitionCity');

  const onLoginSubmit = async (data: LoginFormValues) => {
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({ title: 'Login Successful', description: `Welcome back!` });
      router.push('/');
    } catch (error) {
      console.error("Login failed:", error);
      toast({ variant: 'destructive', title: 'Login Failed', description: 'Invalid credentials. Please try again.' });
    }
  };
  
  const handleGoogleSignIn = async () => {
    if (!selectedUserType && !isLoginView) {
        toast({ variant: 'destructive', title: 'Please select a user type', description: 'You must select a user type to sign up with Google.' });
        return;
    }

    const provider = new GoogleAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        let isNewUser = true;
        
        // Save user info to 'users' collection for all Google sign-ins
        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (!userDocSnap.exists()) {
             await setDoc(userDocRef, {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
            });
        }


        if (user) {
            const studentDoc = await getDoc(doc(db, "placed_students", user.uid));
            const aspirantDoc = await getDoc(doc(db, "aspirants", user.uid));
            const turfDoc = await getDoc(doc(db, "turf_games", user.uid));
            if (studentDoc.exists() || aspirantDoc.exists() || turfDoc.exists()) {
                isNewUser = false;
            }
        }
        
        toast({ title: 'Sign In Successful!', description: `Welcome, ${user.displayName}!`});
        
        if (isNewUser && selectedUserType === 'aspirant') {
            router.push('/aspirants');
        } else if (isNewUser && selectedUserType === 'student') {
            router.push('/connect');
        } else if (isNewUser && selectedUserType === 'player') {
            router.push('/turf');
        } else {
            router.push('/');
        }

    } catch (error) {
        console.error("Google Sign-In failed:", error);
        toast({ variant: 'destructive', title: 'Google Sign-In Failed', description: 'Could not sign you in with Google. Please try again.'});
    }
  };

  const onSignupSubmit = async (data: SignupFormValues) => {
      try {
        const { email, password, profile, userType } = data;
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update Firebase auth profile
        await updateProfile(user, { displayName: profile.name });

        let profileData: any = {
            ...profile,
            uid: user.uid,
            email: user.email,
            imageUrl: user.photoURL,
            userType,
        };
        
        let collectionName = '';
        let redirectPath = '/';

        if(userType === 'student') {
            collectionName = 'placed_students';
            redirectPath = '/connect';
            await setDoc(doc(db, collectionName, user.uid), profileData);
        } else if (userType === 'aspirant') {
            collectionName = 'aspirants';
            redirectPath = '/aspirants';
            await setDoc(doc(db, collectionName, user.uid), profileData);
        } else if (userType === 'player') {
            collectionName = 'turf_games';
            redirectPath = '/turf';
            profileData = {
                ...profileData,
                name: `${profile.name}'s Team`,
                sportName: profile.sport === 'Other' ? profile.otherSport : profile.sport,
                slots: 1,
                date: 'Sat, Aug 3',
                time: '8:00 PM',
            }
            await addDoc(collection(db, collectionName), profileData); // Use addDoc for turf for now
        }
        
        toast({ title: 'Signup Successful!', description: 'Welcome! Your profile has been created.' });
        router.push(redirectPath);

      } catch (error: any) {
          console.error("Signup failed:", error);
          toast({ variant: 'destructive', title: 'Signup Failed', description: error.message || 'Could not create your account. Please try again.' });
      }
  };

  const stateOptions = useMemo(() => indianStates.map(s => ({ value: s, label: s })), []);

  const availableCityOptions = useMemo(() => {
    const cities = citiesByState[formStateValue] || [];
    return cities.map(c => ({ value: c, label: c }));
  }, [formStateValue]);

  const availableTuitionCityOptions = useMemo(() => {
    const cities = citiesByState[tuitionStateValue] || [];
    const tuitionHubs = cities.filter(city => Object.keys(tuitionsByCity).includes(city));
    if (tuitionHubs.length > 0) {
        return tuitionHubs.map(c => ({ value: c, label: c }));
    }
    return cities.map(c => ({ value: c, label: c }));
  }, [tuitionStateValue]);

  const tuitionNameOptions = useMemo(() => {
    const tuitions = tuitionsByCity[tuitionCityValue] || [];
    return tuitions.map(t => ({ value: t, label: t }));
  }, [tuitionCityValue]);

  const renderProfileForm = () => {
    const { formState: { errors } } = signupForm;
    const profileErrors = errors.profile as any || {};

    switch (selectedUserType) {
      case 'student':
        return (
          <>
            <h4 className="font-semibold text-foreground pt-4">Company Match Profile</h4>
            <div className="space-y-2">
              <Label htmlFor="profile.name">Your Name</Label>
              <Input id="profile.name" placeholder="e.g. Priya Sharma" {...signupForm.register('profile.name')} />
              {profileErrors.name && <p className="text-sm text-destructive">{profileErrors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile.college">Your College</Label>
              <Input id="profile.college" placeholder="e.g. IIT Bombay" {...signupForm.register('profile.college')} />
               {profileErrors.college && <p className="text-sm text-destructive">{profileErrors.college.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Joining Company</Label>
              <Controller
                name="profile.company"
                control={signupForm.control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue placeholder="Select Company" /></SelectTrigger>
                    <SelectContent>
                      {['TCS', 'Infosys', 'Wipro', 'Cognizant', 'Capgemini'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )}
              />
               {profileErrors.company && <p className="text-sm text-destructive">{profileErrors.company.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Joining State</Label>
                <Controller
                    name="profile.state"
                    control={signupForm.control}
                    render={({ field }) => (
                         <Combobox 
                            options={stateOptions}
                            value={field.value}
                            onChange={(value) => {
                                field.onChange(value);
                                signupForm.setValue('profile.city', '');
                            }}
                            placeholder="Select State"
                            searchPlaceholder="Search state..."
                        />
                    )}
                />
                 {profileErrors.state && <p className="text-sm text-destructive">{profileErrors.state.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="profile.city">Joining City</Label>
                <Controller
                    name="profile.city"
                    control={signupForm.control}
                    render={({ field }) => (
                       <Combobox
                            options={availableCityOptions}
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Select City"
                            searchPlaceholder="Search city..."
                            disabled={!formStateValue}
                        />
                    )}
                />
                 {profileErrors.city && <p className="text-sm text-destructive">{profileErrors.city.message}</p>}
            </div>
          </>
        );
      case 'aspirant':
        return (
          <>
            <h4 className="font-semibold text-foreground pt-4">Aspirant Match Profile</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="profile.name">Your Name</Label>
                    <Input id="profile.name" placeholder="e.g. Priya Sharma" {...signupForm.register('profile.name')} />
                    {profileErrors.name && <p className="text-sm text-destructive">{profileErrors.name.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label>Preparing for</Label>
                     <Controller
                        name="profile.exam"
                        control={signupForm.control}
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger><SelectValue placeholder="Select Exam" /></SelectTrigger>
                            <SelectContent>
                              {['JEE', 'NEET', 'UPSC', 'MPSC', 'GATE', 'CAT'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        )}
                      />
                       {profileErrors.exam && <p className="text-sm text-destructive">{profileErrors.exam.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label>Your State</Label>
                    <Controller
                        name="profile.state"
                        control={signupForm.control}
                        render={({ field }) => (
                            <Combobox 
                                options={stateOptions}
                                value={field.value}
                                onChange={(value) => {
                                    field.onChange(value);
                                    signupForm.setValue('profile.city', '');
                                }}
                                placeholder="Select State"
                                searchPlaceholder="Search state..."
                            />
                        )}
                    />
                     {profileErrors.state && <p className="text-sm text-destructive">{profileErrors.state.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="profile.city">Your City</Label>
                    <Controller
                        name="profile.city"
                        control={signupForm.control}
                        render={({ field }) => (
                             <Combobox
                                options={availableCityOptions}
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="Select City"
                                searchPlaceholder="Search city..."
                                disabled={!formStateValue}
                            />
                        )}
                    />
                     {profileErrors.city && <p className="text-sm text-destructive">{profileErrors.city.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label>Tuition State</Label>
                    <Controller
                        name="profile.tuitionState"
                        control={signupForm.control}
                        render={({ field }) => (
                            <Combobox 
                                options={stateOptions}
                                value={field.value}
                                onChange={(value) => {
                                    field.onChange(value);
                                    signupForm.setValue('profile.tuitionCity', '');
                                    signupForm.setValue('profile.tuitionName', '');
                                }}
                                placeholder="Select State"
                                searchPlaceholder="Search state..."
                            />
                        )}
                    />
                     {profileErrors.tuitionState && <p className="text-sm text-destructive">{profileErrors.tuitionState.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="profile.tuitionCity">Tuition City</Label>
                     <Controller
                        name="profile.tuitionCity"
                        control={signupForm.control}
                        render={({ field }) => (
                            <Combobox
                                options={availableTuitionCityOptions}
                                value={field.value}
                                onChange={(value) => {
                                    field.onChange(value);
                                    signupForm.setValue('profile.tuitionName', '');
                                }}
                                placeholder="Select Tuition City"
                                searchPlaceholder="Search tuition city..."
                                disabled={!tuitionStateValue}
                            />
                        )}
                    />
                     {profileErrors.tuitionCity && <p className="text-sm text-destructive">{profileErrors.tuitionCity.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="profile.tuitionName">Tuition Name</Label>
                    <Input id="profile.tuitionName" placeholder="e.g. Allen" {...signupForm.register('profile.tuitionName')} />
                    {profileErrors.tuitionName && <p className="text-sm text-destructive">{profileErrors.tuitionName.message}</p>}
                </div>
                 <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="profile.description">Short Description (Optional)</Label>
                    <Textarea id="profile.description" placeholder="Describe your study goals..." {...signupForm.register('profile.description')} />
                  </div>
            </div>
          </>
        );
      case 'player':
        const selectedSport = signupForm.watch('profile.sport');
        return (
          <>
            <h4 className="font-semibold text-foreground pt-4">Turf Match Profile</h4>
            <div className="space-y-2">
                <Label htmlFor="profile.name">Your Name</Label>
                <Input id="profile.name" placeholder="e.g. Shivrup" {...signupForm.register('profile.name')} />
                {profileErrors.name && <p className="text-sm text-destructive">{profileErrors.name.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Sport</Label>
                 <Controller
                    name="profile.sport"
                    control={signupForm.control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Sport" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Football">Football</SelectItem>
                          <SelectItem value="Cricket">Cricket</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {profileErrors.sport && <p className="text-sm text-destructive">{profileErrors.sport.message}</p>}
            </div>
            {selectedSport === 'Other' && (
                  <div className="space-y-2">
                    <Label htmlFor="profile.otherSport">Specify Sport</Label>
                    <Input id="profile.otherSport" placeholder="e.g. Badminton" {...signupForm.register('profile.otherSport')} />
                    {profileErrors.otherSport && <p className="text-sm text-destructive">{profileErrors.otherSport.message}</p>}
                  </div>
              )}
            <div className="space-y-2">
                <Label htmlFor="profile.city">City</Label>
                 <Controller
                    name="profile.city"
                    control={signupForm.control}
                    render={({ field }) => (
                        <Combobox
                            options={citiesByState['Maharashtra'].map(c => ({ value: c, label: c }))}
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Select City"
                            searchPlaceholder="Search city..."
                        />
                    )}
                />
                {profileErrors.city && <p className="text-sm text-destructive">{profileErrors.city.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="profile.location">Turf Name</Label>
                <Input id="profile.location" placeholder="e.g. Andheri Sports Complex" {...signupForm.register('profile.location')} />
                {profileErrors.location && <p className="text-sm text-destructive">{profileErrors.location.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="profile.totalSlots">Players Needed</Label>
                <Input id="profile.totalSlots" type="number" placeholder="e.g. 10" {...signupForm.register('profile.totalSlots')} />
                {profileErrors.totalSlots && <p className="text-sm text-destructive">{profileErrors.totalSlots.message}</p>}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fade-in">
      <PageHeader
        title={isLoginView ? 'Welcome Back!' : 'Join Bromet'}
        subtitle={isLoginView ? 'Log in to continue your journey.' : 'Create an account to start connecting.'}
      />
      <div className="container mx-auto flex justify-center px-4 md:px-6 pb-16">
        <Card className="w-full max-w-md md:max-w-2xl">
          <CardHeader>
            <CardTitle>{isLoginView ? 'Login' : 'Sign Up'}</CardTitle>
            <CardDescription>
              {isLoginView ? 'Enter your credentials to access your account.' : 'Fill in the details to create your account.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoginView ? (
              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4 max-w-sm mx-auto">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="you@example.com" {...loginForm.register('email')} />
                  {loginForm.formState.errors.email && <p className="text-sm text-destructive">{loginForm.formState.errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                   <div className="relative">
                    <Input id="password" type={showPassword ? 'text' : 'password'} {...loginForm.register('password')} />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                      onClick={() => setShowPassword(prev => !prev)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
                    </Button>
                  </div>
                   {loginForm.formState.errors.password && <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>}
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="remember-me" {...loginForm.register('rememberMe')} />
                  <Label htmlFor="remember-me" className="text-sm font-normal">Remember me</Label>
                </div>
                <Button type="submit" className="w-full">Login</Button>
              </form>
            ) : (
              <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-6">
                 <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input id="signup-email" type="email" placeholder="you@example.com" {...signupForm.register('email')} />
                   {signupForm.formState.errors.email && <p className="text-sm text-destructive">{signupForm.formState.errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Input id="signup-password" type={showSignUpPassword ? 'text' : 'password'} {...signupForm.register('password')} />
                     <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                      onClick={() => setShowSignUpPassword(prev => !prev)}
                    >
                      {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      <span className="sr-only">{showSignUpPassword ? 'Hide password' : 'Show password'}</span>
                    </Button>
                  </div>
                  {signupForm.formState.errors.password && <p className="text-sm text-destructive">{signupForm.formState.errors.password.message}</p>}
                </div>
                <div>
                  <Label>I am signing up for...</Label>
                    <Controller
                        name="userType"
                        control={signupForm.control}
                        render={({ field }) => (
                             <RadioGroup
                                onValueChange={(value) => {
                                  const userTypeValue = value as 'student' | 'aspirant' | 'player';
                                  field.onChange(userTypeValue)
                                  setSelectedUserType(userTypeValue);
                                }}
                                value={field.value || ''}
                                className="mt-2 space-y-2"
                              >
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="student" id="student" />
                                  <Label htmlFor="student" className="font-normal flex items-center gap-2">Company Match <Badge variant="secondary">Beta</Badge></Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="aspirant" id="aspirant" />
                                  <Label htmlFor="aspirant" className="font-normal">Aspirant Match</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="player" id="player" />
                                  <Label htmlFor="player" className="font-normal flex items-center gap-2">Turf Match <Badge variant="secondary">Beta</Badge></Label>
                                </div>
                              </RadioGroup>
                        )}
                    />
                    {signupForm.formState.errors.userType && <p className="text-sm text-destructive">{signupForm.formState.errors.userType.message}</p>}
                </div>
                
                {selectedUserType && (
                    <div className="space-y-4 border-t pt-4 mt-4">
                        {renderProfileForm()}
                    </div>
                )}

                <Button type="submit" className="w-full" disabled={!selectedUserType}>Create Account</Button>
              </form>
            )}

            <div className="relative max-w-sm mx-auto">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                </div>
            </div>

            <Button variant="outline" className="w-full max-w-sm mx-auto flex" onClick={handleGoogleSignIn}>
                <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177 62.3L381.8 128C344.4 94.6 298.4 79.2 248 79.2c-83 0-150.2 67.2-150.2 150.2s67.2 150.2 150.2 150.2c96.3 0 138.1-70.4 143.2-107.5H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path></svg>
                {isLoginView ? 'Login with Google' : 'Sign up with Google'}
            </Button>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button variant="link" onClick={() => {
                const newIsLoginView = !isLoginView;
                setIsLoginView(newIsLoginView);
                if (!newIsLoginView) {
                    router.push('/login?action=signup');
                } else {
                    router.push('/login');
                }
                setSelectedUserType(null)
                signupForm.reset()
             }}>
              {isLoginView ? "Don't have an account? Sign up" : 'Already have an account? Login'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}


export default function LoginPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-18rem)]">
        <div className="relative">
          <div className="h-24 w-24 rounded-full border-t-8 border-b-8 border-muted"></div>
          <div className="absolute top-0 left-0 h-24 w-24 rounded-full border-t-8 border-b-8 border-primary spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  )
}
