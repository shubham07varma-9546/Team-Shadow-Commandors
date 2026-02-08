"use client";

import { SimulationProvider } from "@/context/SimulationProvider";

export default function DoctorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SimulationProvider>
            {children}
        </SimulationProvider>
    );
}
