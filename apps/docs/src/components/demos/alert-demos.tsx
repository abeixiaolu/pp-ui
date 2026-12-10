"use client";

import { Alert, Button } from "@palmpay/ui";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Alert, Button } from "@palmpay/ui";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";

export function AlertBasicDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Alert variant="info" icon={<Info className="size-4" />} title="Scheduled maintenance" description="The clearing gateway will be under maintenance this Sunday from 02:00 to 03:00." />
      <Alert variant="success" icon={<CheckCircle2 className="size-4" />} title="Identity verified" description="Your merchant account can now accept payments." />
      <Alert variant="warning" icon={<AlertTriangle className="size-4" />} title="API key expires soon" description="Rotate your API key within 7 days." action={<Button size="sm" variant="secondary">Rotate key</Button>} />
      <Alert variant="error" icon={<AlertCircle className="size-4" />} title="Payout channel unavailable" description="The bank timed out. Payments have been rerouted to the backup channel." />
    </div>
  );
}`;

export function AlertBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-lg flex-col gap-3">
        <Alert
          variant="info"
          icon={<Info className="size-4" />}
          title="Scheduled maintenance"
          description="The clearing gateway will be under maintenance this Sunday from 02:00 to 03:00."
        />
        <Alert
          variant="success"
          icon={<CheckCircle2 className="size-4" />}
          title="Identity verified"
          description="Your merchant account can now accept payments."
        />
        <Alert
          variant="warning"
          icon={<AlertTriangle className="size-4" />}
          title="API key expires soon"
          description="Rotate your API key within 7 days."
          action={
            <Button size="sm" variant="secondary">
              Rotate key
            </Button>
          }
        />
        <Alert
          variant="error"
          icon={<AlertCircle className="size-4" />}
          title="Payout channel unavailable"
          description="The bank timed out. Payments have been rerouted to the backup channel."
        />
      </div>
    </DemoBox>
  );
}
