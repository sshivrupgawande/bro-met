

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Search, User, Building, MessageSquare } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { auth, db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, getDoc, doc, setDoc, getDocs, addDoc } from 'firebase/firestore';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { User as FirebaseUser } from 'firebase/auth';
import { Combobox } from '@/components/ui/combobox';
import { useRouter } from 'next/navigation';


const aspirantProfileSchema = z.object({
  name: z.string().min(3, { message: 'Name must be at least 3 characters.' }),
  exam: z.string().min(1, { message: 'Please select an exam.' }),
  state: z.string().min(2, { message: 'State is required.' }),
  city: z.string().min(2, { message: 'City is required.' }),
  tuitionState: z.string().min(2, { message: 'Tuition state is required.' }),
  tuitionCity: z.string().min(2, { message: 'Tuition city is required.' }),
  tuitionName: z.string().min(2, { message: 'Tuition name is required.' }),
  description: z.string().optional(),
});

type AspirantProfileValues = z.infer<typeof aspirantProfileSchema>;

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


function CreateAspirantProfile({ user }: { user: FirebaseUser }) {
  const { toast } = useToast();
  const form = useForm<AspirantProfileValues>({
    resolver: zodResolver(aspirantProfileSchema),
    defaultValues: {
      name: user.displayName || '',
      exam: '',
      state: '',
      city: '',
      tuitionState: '',
      tuitionCity: '',
      tuitionName: '',
      description: '',
    },
  });

  const formStateValue = form.watch('state');
  const tuitionStateValue = form.watch('tuitionState');
  const tuitionCityValue = form.watch('tuitionCity');

  const onSubmit = async (data: AspirantProfileValues) => {
    try {
      const docRef = doc(db, 'aspirants', user.uid);
      await setDoc(docRef, {
        ...data,
        uid: user.uid,
        email: user.email,
        imageUrl: user.photoURL,
        userType: 'aspirant'
      });
      toast({ title: "Profile Created!", description: "You can now connect with other aspirants." });
    } catch (error) {
      console.error("Error creating profile:", error);
      toast({ variant: 'destructive', title: "Error", description: "Could not create your profile." });
    }
  };
  
  const stateOptions = useMemo(() => indianStates.map(s => ({ value: s, label: s })), []);
  
  const availableCityOptions = useMemo(() => {
    const cities = citiesByState[formStateValue] || [];
    return cities.map(c => ({ value: c, label: c }));
  }, [formStateValue]);

  const availableTuitionCityOptions = useMemo(() => {
    const cities = citiesByState[tuitionStateValue] || [];
    return cities.map(c => ({ value: c, label: c }));
  }, [tuitionStateValue]);

  const tuitionNameOptions = useMemo(() => {
    const tuitions = tuitionsByCity[tuitionCityValue] || [];
    return tuitions.map(t => ({ value: t, label: t }));
  }, [tuitionCityValue]);

  return (
    <Card className="max-w-4xl mx-auto mb-12">
      <CardHeader>
        <CardTitle>Create Your Aspirant Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input id="name" {...form.register('name')} />
                {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Preparing for</Label>
                 <Controller
                    name="exam"
                    control={form.control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Exam" /></SelectTrigger>
                        <SelectContent>
                          {['JEE', 'NEET', 'UPSC', 'MPSC', 'GATE', 'CAT'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  />
                   {form.formState.errors.exam && <p className="text-sm text-destructive">{form.formState.errors.exam.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Your State</Label>
                <Controller
                    name="state"
                    control={form.control}
                    render={({ field }) => (
                        <Combobox 
                            options={stateOptions}
                            value={field.value}
                            onChange={(value) => {
                                field.onChange(value);
                                form.setValue('city', '');
                            }}
                            placeholder="Select State"
                            searchPlaceholder="Search state..."
                        />
                    )}
                />
                 {form.formState.errors.state && <p className="text-sm text-destructive">{form.formState.errors.state.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Your City</Label>
                <Controller
                    name="city"
                    control={form.control}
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
                 {form.formState.errors.city && <p className="text-sm text-destructive">{form.formState.errors.city.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Tuition State</Label>
                <Controller
                    name="tuitionState"
                    control={form.control}
                    render={({ field }) => (
                        <Combobox 
                            options={stateOptions}
                            value={field.value}
                            onChange={(value) => {
                                field.onChange(value);
                                form.setValue('tuitionCity', '');
                                form.setValue('tuitionName', '');
                            }}
                            placeholder="Select State"
                            searchPlaceholder="Search state..."
                        />
                    )}
                />
                 {form.formState.errors.tuitionState && <p className="text-sm text-destructive">{form.formState.errors.tuitionState.message}</p>}
            </div>
             <div className="space-y-2">
                <Label>Tuition City</Label>
                 <Controller
                    name="tuitionCity"
                    control={form.control}
                    render={({ field }) => (
                        <Combobox
                            options={availableTuitionCityOptions}
                            value={field.value}
                            onChange={(value) => {
                                field.onChange(value);
                                form.setValue('tuitionName', '');
                            }}
                            placeholder="Select Tuition City"
                            searchPlaceholder="Search tuition city..."
                            disabled={!tuitionStateValue}
                        />
                    )}
                />
                 {form.formState.errors.tuitionCity && <p className="text-sm text-destructive">{form.formState.errors.tuitionCity.message}</p>}
            </div>
            <div className="space-y-2 md:col-span-1">
                <Label htmlFor="tuitionName">Tuition Name</Label>
                <Input id="tuitionName" {...form.register('tuitionName')} placeholder="e.g. Allen" />
                {form.formState.errors.tuitionName && <p className="text-sm text-destructive">{form.formState.errors.tuitionName.message}</p>}
            </div>
            <div className="md:col-span-3 space-y-2">
                <Label htmlFor="description">Short Description (Optional)</Label>
                <Textarea id="description" placeholder="Describe your study goals..." {...form.register('description')} />
            </div>
            <div className="md:col-span-3">
                <Button type="submit" className="w-full">Create Profile</Button>
            </div>
        </form>
      </CardContent>
    </Card>
  );
}


export default function AspirantsPage() {
  const [allAspirants, setAllAspirants] = useState<(AspirantProfileValues & { id: string, uid: string, imageUrl?: string })[]>([]);
  const [filters, setFilters] = useState({
      state: '',
      city: '',
      tuitionState: '',
      tuitionCity: '',
      tuitionName: '',
      exam: 'all',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [hasAspirantProfile, setHasAspirantProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const checkProfile = async () => {
            const docRef = doc(db, "aspirants", currentUser.uid);
            const docSnap = await getDoc(docRef);
            setHasAspirantProfile(docSnap.exists());
        };
        checkProfile();
        // Also check when a new profile is created
        const q = query(collection(db, "aspirants"), where("uid", "==", currentUser.uid));
        const unsubscribeProfile = onSnapshot(q, (snapshot) => {
            setHasAspirantProfile(!snapshot.empty);
        });
        return () => unsubscribeProfile();
      } else {
        setHasAspirantProfile(false);
      }
      setLoading(false);
    });

    const unsubscribeAspirants = onSnapshot(query(collection(db, "aspirants")), (querySnapshot) => {
      const aspirants: (AspirantProfileValues & { id: string, uid: string, imageUrl?: string })[] = [];
      querySnapshot.forEach((doc) => {
        aspirants.push({ ...(doc.data() as AspirantProfileValues), id: doc.id, uid: doc.data().uid, imageUrl: doc.data().imageUrl });
      });
      setAllAspirants(aspirants);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeAspirants();
    };
  }, []);

  const filteredProfiles = useMemo(() => {
    if (!searched) {
      return allAspirants;
    }
    return allAspirants.filter(profile => {
        return (filters.state ? profile.state.toLowerCase() === filters.state.toLowerCase() : true) &&
               (filters.city ? profile.city.toLowerCase() === filters.city.toLowerCase() : true) &&
               (filters.tuitionState ? profile.tuitionState.toLowerCase() === filters.tuitionState.toLowerCase() : true) &&
               (filters.tuitionCity ? profile.tuitionCity.toLowerCase() === filters.tuitionCity.toLowerCase() : true) && 
               (filters.tuitionName ? profile.tuitionName.toLowerCase().includes(filters.tuitionName.toLowerCase()) : true) &&
               (filters.exam !== 'all' ? profile.exam === filters.exam : true) &&
               (searchQuery ? profile.name.toLowerCase().includes(searchQuery.toLowerCase()) : true);
    });
  }, [allAspirants, filters, searched, searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
  };
  
  const handleFilterChange = (filterName: keyof typeof filters) => (value: string) => {
    const newFilters = { ...filters, [filterName]: value };
    if (filterName === 'state') {
        newFilters.city = ''; 
    }
    if (filterName === 'tuitionState') {
        newFilters.tuitionCity = '';
        newFilters.tuitionName = '';
    }
     if (filterName === 'tuitionCity') {
        newFilters.tuitionName = '';
    }
    setFilters(newFilters);
  }
  
  const handleChat = async (recipientId: string) => {
    if (!user) {
        router.push('/login');
        return;
    }

    const currentUserId = user.uid;
    // Create a consistent chat ID by sorting the user IDs
    const chatId = [currentUserId, recipientId].sort().join('_');
    const chatRef = doc(db, 'chats', chatId);

    try {
        const chatSnap = await getDoc(chatRef);
        if (!chatSnap.exists()) {
            await setDoc(chatRef, {
                participants: [currentUserId, recipientId],
                createdAt: new Date(),
            });
        }
        router.push(`/chat/${chatId}`);
    } catch (error) {
        console.error("Error creating or fetching chat:", error);
    }
  };


  const uniqueExams = useMemo(() => ['all', ...Array.from(new Set(allAspirants.map(g => g.exam)))], [allAspirants]);
  
  const stateOptions = useMemo(() => indianStates.map(s => ({ value: s, label: s })), []);
  const allStateOptions = useMemo(() => [{value: "all", label: "All States"}, ...stateOptions], [stateOptions]);
  
  const availableCitiesForFilter = useMemo(() => {
    if (!filters.state) return [];
    const cities = citiesByState[filters.state] || [];
    return cities.map(c => ({ value: c, label: c }));
  }, [filters.state]);
  
  const availableTuitionCitiesForFilter = useMemo(() => {
    if (!filters.tuitionState) return [];
    const cities = citiesByState[filters.tuitionState] || [];
    const tuitionHubs = cities.filter(city => Object.keys(tuitionsByCity).includes(city));
    return tuitionHubs.map(c => ({ value: c, label: c }));
  }, [filters.tuitionState]);

  const tuitionNameOptionsForFilter = useMemo(() => {
    if (!filters.tuitionCity) return [];
    const tuitions = tuitionsByCity[filters.tuitionCity] || [];
    return tuitions.map(t => ({ value: t, label: t }));
  }, [filters.tuitionCity]);


  if (loading) {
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
    <div className="fade-in">
      <PageHeader
        title="Don’t Prepare Alone. Find Your Tribe."
        subtitle="Connect with fellow aspirants in your locality. Share resources, form study groups, and motivate each other on the journey to success."
      />
      <div className="container mx-auto px-4 md:px-6 pb-16">
        
        <Alert className="max-w-5xl mx-auto mb-8">
            <Terminal className="h-4 w-4" />
            <AlertTitle>{!user ? 'Login to Continue' : (hasAspirantProfile ? 'You\'re all set!' : 'Create Your Profile')}</AlertTitle>
            <AlertDescription>
                 {!user 
                    ? 'Please log in to search for fellow aspirants.'
                    : !hasAspirantProfile
                        ? 'Please create your aspirant profile below to appear in search results and connect with others.'
                        : 'You can now search for other aspirants using the filters below.'
                }
            </AlertDescription>
        </Alert>
        
        {!loading && user && !hasAspirantProfile && <CreateAspirantProfile user={user} />}


        <form onSubmit={handleSearch} className="max-w-6xl mx-auto mb-12 bg-card p-4 sm:p-6 rounded-lg shadow">
            <fieldset disabled={!user} className="disabled:opacity-50 disabled:cursor-not-allowed">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 items-end">
                    <div className="flex flex-col gap-2">
                        <Label>Search by Name</Label>
                        <Input 
                          name="searchQuery" 
                          placeholder="e.g., Priya Sharma" 
                          value={searchQuery} 
                          onChange={(e) => setSearchQuery(e.target.value)} 
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label>Exam</Label>
                        <Select value={filters.exam} onValueChange={handleFilterChange('exam')}>
                            <SelectTrigger><SelectValue placeholder="Select Exam" /></SelectTrigger>
                            <SelectContent>
                                 {uniqueExams.map(c => <SelectItem key={c} value={c}>{c === 'all' ? 'All Exams' : c}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="flex flex-col gap-2">
                        <Label>State</Label>
                         <Combobox
                            options={allStateOptions}
                            value={filters.state}
                            onChange={(value) => handleFilterChange('state')(value === 'all' ? '' : value)}
                            placeholder="Select State"
                            searchPlaceholder="Search state..."
                         />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label>City</Label>
                        <Combobox
                            options={availableCitiesForFilter}
                            value={filters.city}
                            onChange={handleFilterChange('city')}
                            placeholder="Select City"
                            searchPlaceholder="Search city..."
                            disabled={!filters.state}
                        />
                    </div>
                     <div className="flex flex-col gap-2">
                        <Label>Tuition State</Label>
                         <Combobox
                            options={allStateOptions}
                            value={filters.tuitionState}
                            onChange={(value) => handleFilterChange('tuitionState')(value === 'all' ? '' : value)}
                            placeholder="Select State"
                            searchPlaceholder="Search state..."
                         />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label>Tuition City</Label>
                        <Combobox
                            options={availableTuitionCitiesForFilter}
                            value={filters.tuitionCity}
                            onChange={handleFilterChange('tuitionCity')}
                            placeholder="Select Tuition City"
                            searchPlaceholder="Search city..."
                            disabled={!filters.tuitionState}
                        />
                    </div>
                    <div className="flex flex-col gap-2 lg:col-span-2">
                        <Label>Tuition Name</Label>
                        <Input 
                            placeholder="e.g., Allen"
                            value={filters.tuitionName}
                            onChange={(e) => handleFilterChange('tuitionName')(e.target.value)}
                        />
                    </div>
                    <div className="lg:col-span-4">
                        <Button type="submit" className="w-full h-10 mt-2 md:mt-4">
                            <Search className="mr-2 h-4 w-4" /> Search for Aspirants
                        </Button>
                    </div>
                </div>
            </fieldset>
        </form>
        

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProfiles
            .filter(profile => profile.uid !== user?.uid)
            .map(profile => (
            <Card key={profile.id} className="flex flex-col transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
              <CardHeader className="flex-row items-center gap-4 p-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={profile.imageUrl || `https://placehold.co/48x48.png`} data-ai-hint="person" />
                    <AvatarFallback>{profile.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{profile.name}</CardTitle>
                    <Badge variant={profile.exam === 'JEE' || profile.exam === 'UPSC' ? 'default' : 'secondary'} className="mt-1">{profile.exam}</Badge>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow p-4 pt-0">
                 {profile.description && <p className="text-sm text-muted-foreground pb-4">{profile.description}</p>}
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start">
                    <MapPin className="mr-2 h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Hometown: {profile.city}, {profile.state}</span>
                  </div>
                  <div className="flex items-start">
                    <Building className="mr-2 h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Tuition: {profile.tuitionName} ({profile.tuitionCity})</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button className="w-full" onClick={() => handleChat(profile.uid)} disabled={!user}>
                  <MessageSquare className="mr-2 h-4 w-4" /> Chat
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        
        {searched && filteredProfiles.length === 0 && (
          <div className="text-center py-16">
            <p className="text-lg text-muted-foreground">No one found for your filters. Try a different search!</p>
          </div>
        )}
      </div>
    </div>
  );
}
