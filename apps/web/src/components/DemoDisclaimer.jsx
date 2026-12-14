import { AlertCircle, X } from 'lucide-react';
import { useState } from 'react';
export function DemoDisclaimer() {
    const [isVisible, setIsVisible] = useState(true);
    if (!isVisible)
        return null;
    return (<div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-900 dark:text-amber-100 px-4 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1">
        <AlertCircle className="h-5 w-5 flex-shrink-0 text-amber-600"/>
        <p className="text-sm font-medium">
          <span className="font-bold">Demo Notice:</span> Voyagera is a UI kit demonstration. Booking flows and payments are mockups. This is not a real travel service.
        </p>
      </div>
      <button onClick={() => setIsVisible(false)} className="text-amber-600 hover:text-amber-700 flex-shrink-0 transition-colors" aria-label="Close disclaimer">
        <X className="h-4 w-4"/>
      </button>
    </div>);
}
