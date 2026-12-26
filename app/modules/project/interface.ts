export interface Project {
  id: string;
  name: string;
  description: string;
  /** The project's own sites. Absent or empty means any site. */
  allowedOrigins?: string[];
  createdAt?: string;
}
