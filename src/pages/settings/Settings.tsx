import { Settings as SettingsIcon } from 'lucide-react';

export const Settings = () => {
  return (
    <div className="card p-12 flex flex-col items-center justify-center text-center gap-4">
      <div className="p-4 bg-gray-100 rounded-2xl">
        <SettingsIcon size={40} className="text-gray-400" />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
        <p className="text-gray-500 mt-1 text-sm">
          Store settings, payment config, shipping zones, and notifications coming soon.
        </p>
      </div>
    </div>
  );
};
