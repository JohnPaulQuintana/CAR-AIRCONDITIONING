export type EstimatePreviewService = {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type EstimatePreviewData = {
  clientName: string;
  address: string;
  contactNo: string;
  carModel: string;
  plateNo: string;
  services: EstimatePreviewService[];
  subtotal: number;
  discount: number;
  total: number;
  notes: string;
  preparedBy: string;
  estimateDate: string;
};

export type EstimateRecord = EstimatePreviewData & {
  id: string;
  createdAt: string;
};
