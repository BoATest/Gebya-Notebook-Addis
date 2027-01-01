import { describe, it, expect } from 'vitest';
import { buildPayPageLink, mapPayTokenResponse } from '../src/utils/payPageLink.js';

describe('payPageLink', () => {
  it('buildPayPageLink keeps existing public params', () => {
    const url = buildPayPageLink({ shopName: 'Abebe Shop', amount: 120, customerName: 'Sara', shopPhone: '0912345678', lang: 'am', base: 'https://gebya.app' });
    expect(url).toBe('https://gebya.app/pay?to=Abebe+Shop&amount=120&from=Sara&phone=0912345678');
  });

  it('maps server channels into PayPage params', () => {
    const mapped = mapPayTokenResponse({
      shopName: 'Abebe Shop',
      amount: 120.5,
      lang: 'am',
      shopPhone: '0912345678',
      shopTelegram: 'abebe',
      channels: {
        enabled: ['tb', 'cbe', 'bk'],
        tb: '0912345678',
        cbePhone: '0911111111',
        cbeAccount: '1000123456789',
        awashPhone: '',
        bankName: 'CBE',
        bankAccount: '1000123456789',
      },
    });
    expect(mapped).toEqual({
      to: 'Abebe Shop',
      amount: '120.5',
      from: '',
      ref: '',
      phone: '0912345678',
      tg: 'abebe',
      tb: '0912345678',
      cbe_p: '0911111111',
      cbe_a: '1000123456789',
      aw_p: '',
      bk_n: 'CBE',
      bk_a: '1000123456789',
      enabled: 'tb,cbe,bk',
      lang: 'am',
    });
  });

  it('handles missing fields safely', () => {
    expect(mapPayTokenResponse(null)).toBeNull();
    const mapped = mapPayTokenResponse({ shopName: 'Shop', lang: 'en' });
    expect(mapped.to).toBe('Shop');
    expect(mapped.amount).toBe('');
    expect(mapped.enabled).toBe('');
    expect(mapped.lang).toBe('en');
  });
});
