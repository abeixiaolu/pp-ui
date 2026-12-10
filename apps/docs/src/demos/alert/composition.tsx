import { Alert, AlertDescription, AlertTitle } from "@palmpay/ui";

export default function AlertCompositionDemo() {
  return (
    <div className="w-full max-w-xl">
      {
        // demo-code-start
        <Alert variant="warning">
          <AlertTitle>额度即将用尽</AlertTitle>
          <AlertDescription>
            <ul>
              <li>当前可用额度为 200 元</li>
              <li>还清本期账单后可恢复额度</li>
            </ul>
          </AlertDescription>
        </Alert>
        // demo-code-end
      }
    </div>
  );
}
