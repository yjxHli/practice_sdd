export enum CompanyStatus { ACTIVE = 'ACTIVE', DISABLED = 'DISABLED' }

export class CompanyName {
  constructor(public readonly value: string) {
    if (!value || value.trim().length === 0) throw new Error('Company name cannot be empty');
    if (value.length > 100) throw new Error('Company name too long (max 100)');
  }
}

export class Scale {
  constructor(public readonly value: string) {
    const valid = ['LESS_THAN_15', '15_TO_50', '50_TO_200', '200_TO_500', '500_TO_1000', 'MORE_THAN_1000'];
    if (!valid.includes(value)) throw new Error(`Invalid scale: ${value}`);
  }
}

export interface Company {
  id: string;
  name: CompanyName;
  logo: string | null;
  description: string | null;
  scale: string | null;
  industry: string | null;
  address: string | null;
  website: string | null;
  status: CompanyStatus;
  createdAt: Date;
  updatedAt: Date;
}

export function createCompany(props: {
  id: string;
  name: CompanyName;
  logo?: string;
  description?: string;
  scale?: string;
  industry?: string;
  address?: string;
  website?: string;
  status?: CompanyStatus;
  createdAt?: Date;
}): Company {
  return {
    id: props.id,
    name: props.name,
    logo: props.logo ?? null,
    description: props.description ?? null,
    scale: props.scale ?? null,
    industry: props.industry ?? null,
    address: props.address ?? null,
    website: props.website ?? null,
    status: props.status ?? CompanyStatus.ACTIVE,
    createdAt: props.createdAt ?? new Date(),
    updatedAt: new Date(),
  };
}

export function canDisableCompany(company: Company): boolean {
  return company.status === CompanyStatus.ACTIVE;
}
