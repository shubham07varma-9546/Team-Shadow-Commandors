"use client";

import DashboardLayout from "@/components/doctor/DashboardLayout";
import { PatientAdmitForm } from "@/components/doctor/PatientAdmitForm";

export default function NewPatientPage() {
    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto py-8 px-4">
                <PatientAdmitForm />
            </div>
        </DashboardLayout>
    );
}
