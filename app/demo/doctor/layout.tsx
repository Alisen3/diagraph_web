import { AppShell } from "../_components/app-shell";
import { getPatient } from "../_data/api";

export default async function DoctorLayout({ children }: LayoutProps<"/demo/doctor">) {
  const patient = await getPatient();
  return <AppShell role="doctor" patient={patient} clinician={patient.clinician}>{children}</AppShell>;
}
