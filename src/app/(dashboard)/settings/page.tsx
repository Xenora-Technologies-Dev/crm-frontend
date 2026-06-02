'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import * as settingsService from '@/services/settings.service';

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.getSettings,
  });

  const [company, setCompany] = useState<Record<string, string>>({});
  const [quotation, setQuotation] = useState<Record<string, string>>({});
  const [email, setEmail] = useState<Record<string, string>>({});

  const init = (s: typeof settings) => {
    if (!s) return;
    setCompany({
      companyName: s.companyName ?? '',
      companyAddress: s.companyAddress ?? '',
      companyEmail: s.companyEmail ?? '',
      companyPhone: s.companyPhone ?? '',
      trnNumber: s.trnNumber ?? '',
      logoUrl: s.logoUrl ?? '',
    });
    setQuotation({
      defaultVatPercent: String(s.defaultVatPercent ?? 5),
      termsAndConditions: s.termsAndConditions ?? '',
      footerText: s.footerText ?? '',
    });
    setEmail({
      smtpHost: s.smtpHost ?? '',
      smtpPort: String(s.smtpPort ?? ''),
      smtpUsername: s.smtpUsername ?? '',
      smtpPassword: s.smtpPassword ?? '',
    });
  };


  const companyMutation = useMutation({
    mutationFn: () => settingsService.updateCompanySettings(company),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  });

  const quotationMutation = useMutation({
    mutationFn: () =>
      settingsService.updateQuotationSettings({
        defaultVatPercent: Number(quotation.defaultVatPercent),
        termsAndConditions: quotation.termsAndConditions,
        footerText: quotation.footerText,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  });

  const emailMutation = useMutation({
    mutationFn: () =>
      settingsService.updateEmailSettings({
        smtpHost: email.smtpHost,
        smtpPort: email.smtpPort ? Number(email.smtpPort) : undefined,
        smtpUsername: email.smtpUsername,
        smtpPassword: email.smtpPassword,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  });

  useEffect(() => {
    if (settings) init(settings);
  }, [settings]);

  if (isLoading) return <p>Loading settings...</p>;

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Settings" description="Company, quotation and email configuration" />

      <Card>
        <CardHeader><CardTitle className="text-base">Company</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {['companyName', 'companyAddress', 'companyEmail', 'companyPhone', 'trnNumber', 'logoUrl'].map((key) => (
            <div key={key} className="space-y-2">
              <Label>{key.replace(/([A-Z])/g, ' $1')}</Label>
              <Input
                value={company[key] ?? ''}
                onChange={(e) => setCompany({ ...company, [key]: e.target.value })}
              />
            </div>
          ))}
          <Button onClick={() => companyMutation.mutate()} disabled={companyMutation.isPending}>Save Company</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Quotation</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Default VAT %</Label>
            <Input
              type="number"
              value={quotation.defaultVatPercent ?? '5'}
              onChange={(e) => setQuotation({ ...quotation, defaultVatPercent: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Terms & Conditions</Label>
            <Textarea
              rows={6}
              value={quotation.termsAndConditions ?? ''}
              onChange={(e) => setQuotation({ ...quotation, termsAndConditions: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Footer Text</Label>
            <Input
              value={quotation.footerText ?? ''}
              onChange={(e) => setQuotation({ ...quotation, footerText: e.target.value })}
            />
          </div>
          <Button onClick={() => quotationMutation.mutate()} disabled={quotationMutation.isPending}>Save Quotation</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Email (SMTP)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {['smtpHost', 'smtpPort', 'smtpUsername', 'smtpPassword'].map((key) => (
            <div key={key} className="space-y-2">
              <Label>{key}</Label>
              <Input
                type={key === 'smtpPassword' ? 'password' : 'text'}
                value={email[key] ?? ''}
                onChange={(e) => setEmail({ ...email, [key]: e.target.value })}
              />
            </div>
          ))}
          <Button onClick={() => emailMutation.mutate()} disabled={emailMutation.isPending}>Save Email</Button>
        </CardContent>
      </Card>
    </div>
  );
}
