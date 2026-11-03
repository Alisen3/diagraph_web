import type { Role } from "../_data/types";

/** Where each interface lives. Kept out of client modules so server pages can import it. */
export const BASE: Record<Role, string> = { patient: "/demo/patient", doctor: "/demo/doctor" };
