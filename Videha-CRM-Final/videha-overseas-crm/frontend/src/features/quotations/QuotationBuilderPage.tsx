import React, { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { QuotationBuilder } from '@videha/quotation-builder/QuotationBuilder';
import type { QuotationData } from '@videha/quotation-builder/types';
import {
  clearBuilderPayload,
  readBuilderPayload,
  type BuilderQuotationData
} from '../../lib/crmToBuilderQuotation';
import '@videha/quotation-builder/styles/quotation-builder.css';

type QuotationBuilderPageProps = {
  initialPayload?: BuilderQuotationData | null;
  onBack: () => void;
};

function toBuilderData(payload: BuilderQuotationData): QuotationData {
  return payload as QuotationData;
}

export const QuotationBuilderPage: React.FC<QuotationBuilderPageProps> = ({
  initialPayload,
  onBack
}) => {
  const [data, setData] = useState<QuotationData | undefined>(
    initialPayload ? toBuilderData(initialPayload) : undefined
  );

  useEffect(() => {
    const payload = initialPayload ?? readBuilderPayload();
    if (payload) {
      setData(toBuilderData(payload));
      clearBuilderPayload();
    } else {
      setData(undefined);
    }
  }, [initialPayload]);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#ffffff]">
      <div className="shrink-0 z-20 border-b border-[#E3E5E9] bg-[#ffffff]/95 backdrop-blur-sm px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#483226] hover:text-[#1F2421] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Quotations
        </button>
        <a
          href="https://qoutationbuilder-videha.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-800 hover:text-violet-950 border border-violet-200 bg-violet-50/70 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          Open Quotation Builder
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        <QuotationBuilder initialData={data} logoSrc="/quotation-logo.png" />
      </div>
    </div>
  );
};
