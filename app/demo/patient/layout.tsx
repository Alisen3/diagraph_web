import { AppShell } from "../_components/app-shell";
import { getPatient } from "../_data/api";

export default async function PatientLayout({ children }: LayoutProps<"/demo/patient">) {
  const patient = await getPatient();
  return <AppShell role="patient" patient={patient} clinician={patient.clinician}>{children}</AppShell>;
}
