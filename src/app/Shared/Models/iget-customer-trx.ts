export interface IGetCustomerTrx {
  pageSize: number;
  pageNumber: number;
  merchantID: number | null;
  dateFrom: string | null;
  dateTo: string | null;
  status: number | null;
}
