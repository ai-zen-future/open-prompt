'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/lib/store';
import { useI18n } from '@/components/providers/i18n-provider';
import { ApiKeyInput } from './api-key-input';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { t } = useI18n();
  const {
    apiKey,
    baseUrl,
    model,
    setApiKey,
    setBaseUrl,
    setModel,
  } = useSettingsStore();

  const [localApiKey, setLocalApiKey] = React.useState(apiKey || '');
  const [localBaseUrl, setLocalBaseUrl] = React.useState(baseUrl || '');
  const [localModel, setLocalModel] = React.useState(model);

  // Update local state when dialog opens
  React.useEffect(() => {
    if (open) {
      setLocalApiKey(apiKey || '');
      setLocalBaseUrl(baseUrl || '');
      setLocalModel(model);
    }
  }, [open, apiKey, baseUrl, model]);

  const handleSave = () => {
    setApiKey(localApiKey || null);
    setBaseUrl(localBaseUrl || null);
    setModel(localModel);
    onOpenChange(false);
  };

  const handleCancel = () => {
    // Reset to current values
    setLocalApiKey(apiKey || '');
    setLocalBaseUrl(baseUrl || '');
    setLocalModel(model);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t.settings.title}</DialogTitle>
          <DialogDescription>
            Configure your OpenAI API settings
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* API Key */}
          <div className="grid gap-2">
            <Label htmlFor="apiKey">{t.settings.apiKey}</Label>
            <ApiKeyInput
              id="apiKey"
              value={localApiKey}
              onChange={setLocalApiKey}
              baseUrl={localBaseUrl}
            />
          </div>

          {/* Base URL */}
          <div className="grid gap-2">
            <Label htmlFor="baseUrl">{t.settings.baseUrl}</Label>
            <Input
              id="baseUrl"
              placeholder="https://api.openai.com/v1"
              value={localBaseUrl}
              onChange={(e) =>
                setLocalBaseUrl((e.target as HTMLInputElement).value)
              }
            />
            <p className="text-xs text-muted-foreground">
              Optional: Use a custom base URL for compatible APIs
            </p>
          </div>

          {/* Model */}
          <div className="grid gap-2">
            <Label htmlFor="model">{t.settings.model}</Label>
            <Input
              id="model"
              placeholder="gpt-4o-mini"
              value={localModel}
              onChange={(e) =>
                setLocalModel((e.target as HTMLInputElement).value)
              }
            />
            <p className="text-xs text-muted-foreground">
              Default model to use for prompt generation
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            {t.settings.cancel}
          </Button>
          <Button onClick={handleSave}>{t.settings.save}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
