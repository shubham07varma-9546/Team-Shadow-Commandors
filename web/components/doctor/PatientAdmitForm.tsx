"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Save, UserPlus, FileText, Activity, AlertTriangle, CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Patient, initialPatients } from "@/lib/mock-data";

// Validation Schema
const admitPatientSchema = z.object({
    // Basic Info
    name: z.string().min(2, "Name must be at least 2 characters"),
    age: z.coerce.number().min(0).max(120),
    gender: z.enum(["Male", "Female", "Other"]),
    contactNumber: z.string().optional(),

    // Medical Details
    symptoms: z.string().min(5, "Please describe the chief complaint"),
    diagnosis: z.string().optional(),
    medicalHistory: z.string().optional(),
    allergies: z.string().optional(),

    // Ward Details
    ward: z.string().min(1, "Please select a ward"),
    bed: z.string().min(1, "Bed number is required"),
    attendingDoctor: z.string().min(1, "Attending doctor is required"),

    // Vitals
    heartRate: z.coerce.number().min(0).max(300),
    bloodPressureSys: z.coerce.number().min(0).max(300),
    bloodPressureDia: z.coerce.number().min(0).max(200),
    spo2: z.coerce.number().min(0).max(100),
    temperature: z.coerce.number().min(20).max(45),
    respiratoryRate: z.coerce.number().min(0).max(100),
});

type AdmitPatientFormValues = z.infer<typeof admitPatientSchema>;

const MOCK_WARDS = [
    { id: "ICU-A", name: "Intensive Care Unit A" },
    { id: "ICU-B", name: "Intensive Care Unit B" },
    { id: "Gen-A", name: "General Ward A" },
    { id: "Gen-B", name: "General Ward B" },
    { id: "ER", name: "Emergency Room" },
    { id: "Surg-1", name: "Surgical Ward 1" },
];

export function PatientAdmitForm() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Initialize form
    const form = useForm({
        resolver: zodResolver(admitPatientSchema),
        defaultValues: {
            name: "",
            age: "" as any,
            gender: undefined,
            contactNumber: "",
            symptoms: "",
            diagnosis: "",
            medicalHistory: "",
            allergies: "",
            ward: "",
            bed: "",
            attendingDoctor: "Dr. Current User", // ideally simulate getting logged in user
            heartRate: 72,
            bloodPressureSys: 120,
            bloodPressureDia: 80,
            spo2: 98,
            temperature: 36.5,
            respiratoryRate: 16,
        },
    });

    // Load draft from localStorage
    useEffect(() => {
        const savedDraft = localStorage.getItem("draft_patient_form");
        if (savedDraft) {
            try {
                const parsed = JSON.parse(savedDraft);
                // Simple check if it matches structure somewhat
                form.reset(parsed);
                toast.info("Draft Restored", { description: "We found an unsaved form draft." });
            } catch (e) {
                console.error("Failed to parse draft", e);
            }
        }
    }, [form]);

    // Save draft on change (debounced manually or just effect)
    useEffect(() => {
        const subscription = form.watch((value) => {
            localStorage.setItem("draft_patient_form", JSON.stringify(value));
        });
        return () => subscription.unsubscribe();
    }, [form.watch]);

    async function onSubmit(data: AdmitPatientFormValues) {
        setIsSubmitting(true);

        try {
            // Simulate API latency
            await new Promise((resolve) => setTimeout(resolve, 1500));

            // Dynamic import to avoid SSR issues with localStorage
            const { getStoredPatients, savePatients } = await import("@/lib/mock-data");
            const currentPatients = getStoredPatients();

            // Create new patient object
            const newPatient: Patient = {
                id: `p${Date.now()}`, // Simple ID generation
                name: data.name,
                age: data.age,
                gender: data.gender,
                contactNumber: data.contactNumber,
                ward: data.ward,
                bed: data.bed,
                status: "Stable", // Default
                admissionDate: new Date().toISOString(),
                attendingDoctor: data.attendingDoctor,
                symptoms: data.symptoms,
                diagnosis: data.diagnosis,
                medicalHistory: data.medicalHistory,
                allergies: data.allergies,
                vitals: {
                    heartRate: data.heartRate,
                    bloodPressureSys: data.bloodPressureSys,
                    bloodPressureDia: data.bloodPressureDia,
                    spo2: data.spo2,
                    temperature: data.temperature,
                    respiratoryRate: data.respiratoryRate,
                },
                history: [], // Empty initially
                alerts: [],
                billing: [], // Empty initially
                dischargeRequest: { status: "none" },
                medications: [],
                reports: [],
            };

            // Save to "database" (localStorage)
            const updatedPatients = [...currentPatients, newPatient];
            savePatients(updatedPatients);

            // Clear draft
            localStorage.removeItem("draft_patient_form");

            toast.success("Patient Admitted Successfully", {
                description: `Patient ID: ${newPatient.id} assigned to ${newPatient.ward}`
            });

            // Redirect to dashboard
            router.push("/doctor/dashboard");

        } catch (error) {
            console.error("Submission error", error);
            toast.error("Failed to admit patient", { description: "Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Patient Admission</h2>
                    <p className="text-slate-500">Register a new patient and assign initial vitals.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/doctor/dashboard">
                        <Button variant="outline" type="button">
                            Cancel
                        </Button>
                    </Link>
                    <Button type="submit" disabled={isSubmitting} className="min-w-[140px]">
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="mr-2 h-4 w-4" />
                                Admit Patient
                            </>
                        )}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* 1. Basic Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <UserPlus className="w-5 h-5 text-blue-600" />
                            Basic Information
                        </CardTitle>
                        <CardDescription>Personal details and identification.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                            <Input id="name" placeholder="e.g. John Smith" {...form.register("name")} />
                            {form.formState.errors.name && <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="age">Age <span className="text-red-500">*</span></Label>
                                <Input id="age" type="number" {...form.register("age")} />
                                {form.formState.errors.age && <p className="text-sm text-red-500">{form.formState.errors.age.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="gender">Gender <span className="text-red-500">*</span></Label>
                                <Select onValueChange={(val) => form.setValue("gender", val as any)} defaultValue={form.getValues("gender")}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Male">Male</SelectItem>
                                        <SelectItem value="Female">Female</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                                {form.formState.errors.gender && <p className="text-sm text-red-500">{form.formState.errors.gender.message}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="contactNumber">Contact Number</Label>
                            <Input id="contactNumber" placeholder="+1 (555) 000-0000" {...form.register("contactNumber")} />
                        </div>
                    </CardContent>
                </Card>

                {/* 2. Medical Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-indigo-600" />
                            Medical Details
                        </CardTitle>
                        <CardDescription>Clinical presentation and history.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="symptoms">Chief Complaint / Symptoms <span className="text-red-500">*</span></Label>
                            <Textarea id="symptoms" placeholder="e.g. Severe chest pain, shortness of breath..." className="min-h-[80px]" {...form.register("symptoms")} />
                            {form.formState.errors.symptoms && <p className="text-sm text-red-500">{form.formState.errors.symptoms.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="diagnosis">Provisional Diagnosis</Label>
                            <Input id="diagnosis" placeholder="e.g. Acute Myocardial Infarction" {...form.register("diagnosis")} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="allergies">Allergies</Label>
                            <Input id="allergies" placeholder="e.g. Penicillin, Peanuts (Comma separated)" {...form.register("allergies")} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="medicalHistory">Medical History</Label>
                            <Textarea id="medicalHistory" placeholder="e.g. Hypertension, T2 Diabetes..." {...form.register("medicalHistory")} />
                        </div>
                    </CardContent>
                </Card>

                {/* 3. Ward & Admission */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            Ward & Admission
                        </CardTitle>
                        <CardDescription>Location and assignment details.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="ward">Ward <span className="text-red-500">*</span></Label>
                                <Select onValueChange={(val) => form.setValue("ward", val)} defaultValue={form.getValues("ward")}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select ward" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {MOCK_WARDS.map(w => (
                                            <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {form.formState.errors.ward && <p className="text-sm text-red-500">{form.formState.errors.ward.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bed">Bed Number <span className="text-red-500">*</span></Label>
                                <Input id="bed" placeholder="e.g. 05" {...form.register("bed")} />
                                {form.formState.errors.bed && <p className="text-sm text-red-500">{form.formState.errors.bed.message}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="attendingDoctor">Attending Doctor <span className="text-red-500">*</span></Label>
                            <Input id="attendingDoctor" {...form.register("attendingDoctor")} />
                            {form.formState.errors.attendingDoctor && <p className="text-sm text-red-500">{form.formState.errors.attendingDoctor.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label>Admission Date & Time</Label>
                            <div className="p-2 border rounded-md bg-slate-50 text-slate-500 text-sm">
                                {new Date().toLocaleString()} (Auto-filled)
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* 4. Initial Vitals */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="w-5 h-5 text-rose-600" />
                            Initial Vitals
                        </CardTitle>
                        <CardDescription>Baseline vital signs recorded at admission.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="heartRate">Heart Rate (bpm)</Label>
                                <Input id="heartRate" type="number" {...form.register("heartRate")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="temperature">Body Temp (°C)</Label>
                                <Input id="temperature" type="number" step="0.1" {...form.register("temperature")} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="bloodPressureSys">BP Systolic</Label>
                                <Input id="bloodPressureSys" type="number" {...form.register("bloodPressureSys")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bloodPressureDia">BP Diastolic</Label>
                                <Input id="bloodPressureDia" type="number" {...form.register("bloodPressureDia")} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="spo2">SpO2 (%)</Label>
                                <Input id="spo2" type="number" {...form.register("spo2")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="respiratoryRate">Resp. Rate</Label>
                                <Input id="respiratoryRate" type="number" {...form.register("respiratoryRate")} />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </form>
    );
}
