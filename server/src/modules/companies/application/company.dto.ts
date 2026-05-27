export interface CreateCompanyDto {
  name: string;
  logo?: string;
  description?: string;
  scale?: string;
  industry?: string;
  address?: string;
  website?: string;
}

export interface UpdateCompanyDto {
  name?: string;
  logo?: string;
  description?: string;
  scale?: string;
  industry?: string;
  address?: string;
  website?: string;
}

export interface CompanyDTO {
  id: string;
  name: string;
  logo: string | null;
  description: string | null;
  scale: string | null;
  industry: string | null;
  address: string | null;
  website: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
