export interface Source {
  id: number;
  name: string;
  reference: string;
  synthetic: boolean;
  imported_at: string;
  notes: string;
  retrieved_at?: string | null;
  license_reference?: string | null;
}
export interface Company {
  original_sector?: string | null;
  classification_system?: string | null;
  sector_mapping_notes?: string | null;
  id: number;
  name: string;
  isin: string;
  ticker: string;
  exchange: string;
  sector: string;
  currency: string;
  source: Source;
}
export interface Price {
  date: string;
  close: number;
  adjusted_close: number | null;
  adjustment_method?: string;
  currency: string;
  source: Source;
}
export interface Emission {
  scope1_status?: "reported" | "estimated" | "unknown";
  scope2_status?: "reported" | "estimated" | "unknown";
  scope3_status?: "reported" | "estimated" | "unknown";
  scope2_basis?: string;
  disclosure_date?: string | null;
  disclosure_reference?: string | null;
  year: number;
  scope1: number | null;
  scope2: number | null;
  scope3: number | null;
  units: string;
  methodology: string;
  notes: string;
  source: Source;
}
export interface Quality {
  company_count: number;
  companies_by_sector: Record<string, number>;
  companies_with_prices: number;
  companies_with_emissions: number;
  price_observations: number;
  emission_observations: number;
  scope_status_counts: Record<string, number>;
  reporting_years: number[];
  usable_matched_observations: number;
  missing_publication_dates: number;
  rejected_import_attempts: number;
  rejected_import_rows: number;
  fx_observations: number;
  fx_currency_distribution: Record<string, number>;
  fx_start: string | null;
  fx_end: string | null;
  notes: string[];
  companies: {
    company_id: number;
    sector: string;
    years: number[];
    price_start: string | null;
    price_end: string | null;
    price_count: number;
    emission_count: number;
    missing_scope_values: Record<string, number>;
    missing_publication_dates: number;
    membership_snapshots: number;
    membership_evidence?: {
      index_name: string;
      as_of: string;
      manifest_sha256: string | null;
    }[];
    unsupported_unit_records: number;
    usable_matched_observations: number;
    return_exclusions: Record<string, number>;
  }[];
}
export interface CoverageStudy {
  issuer_years: number;
  prior_disclosures: {
    year: number;
    sector: string;
    companies: number;
    both_market: number;
  }[];
  price_changes: {
    isin: string;
    company: string;
    currency: string;
    start: string;
    end: string;
    simple_price_change: number;
    log_price_change: number;
  }[];
}
