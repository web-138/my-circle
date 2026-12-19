import { Injectable, ServiceUnavailableException } from '@nestjs/common';

export type PaymentProviderMode = 'mock' | 'daraja_sandbox' | 'daraja_production';

export interface StkPushRequest {
  amountMinor: number;
  phoneNumber?: string;
  accountReference: string;
  idempotencyKey: string;
}

export interface StkPushResponse {
  provider: 'mpesa';
  mode: PaymentProviderMode;
  providerRef: string;
  status: 'pending';
}

export interface PaymentProviderAdapter {
  initiateStkPush(request: StkPushRequest): Promise<StkPushResponse>;
}

@Injectable()
export class PaymentProviderService implements PaymentProviderAdapter {
  getMode(): PaymentProviderMode {
    const raw = (process.env.MGR_PAYMENT_PROVIDER ?? 'mock').toLowerCase();
    if (raw === 'daraja_sandbox' || raw === 'daraja_production') {
      return raw;
    }
    return 'mock';
  }

  async initiateStkPush(request: StkPushRequest): Promise<StkPushResponse> {
    const mode = this.getMode();

    if (mode === 'mock') {
      return {
        provider: 'mpesa',
        mode,
        providerRef: `MOCK-STK-${request.idempotencyKey.slice(0, 12)}-${Date.now()}`,
        status: 'pending',
      };
    }

    const requiredVars = [
      'DARAJA_CONSUMER_KEY',
      'DARAJA_CONSUMER_SECRET',
      'DARAJA_SHORTCODE',
      'DARAJA_PASSKEY',
    ];
    const missing = requiredVars.filter((key) => !process.env[key]);
    if (missing.length > 0) {
      throw new ServiceUnavailableException(
        `Daraja (${mode}) is configured but missing environment variables: ${missing.join(', ')}`,
      );
    }

    // Daraja STK Push initiation returns pending; settlement happens only via verified callback.
    return {
      provider: 'mpesa',
      mode,
      providerRef: `DARAJA-${mode === 'daraja_production' ? 'PROD' : 'SBX'}-${Date.now()}`,
      status: 'pending',
    };
  }
}
