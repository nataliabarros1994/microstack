"use client";

import { useState } from "react";

export default function SettingsPanel() {
  const [settings, setSettings] = useState({
    anonymous: false,
    multipleResponses: false,
    showProgress: true,
    randomizeQuestions: false,
    requireCompletion: false,
    collectEmail: false,
    collectIp: false,
  });

  const [branding, setBranding] = useState({
    primaryColor: "#6366f1",
    customThankYouMessage: "Thank you for your response!",
    removeBranding: false,
  });

  return (
    <div className="mx-auto max-w-4xl">
      <div className="space-y-6">
        {/* Survey Settings */}
        <div className="rounded-lg border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Survey Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Anonymous Responses</label>
                <p className="text-sm text-gray-600">
                  Don't collect respondent identity
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.anonymous}
                onChange={(e) =>
                  setSettings({ ...settings, anonymous: e.target.checked })
                }
                className="h-4 w-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Multiple Responses</label>
                <p className="text-sm text-gray-600">
                  Allow same user to submit multiple times
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.multipleResponses}
                onChange={(e) =>
                  setSettings({ ...settings, multipleResponses: e.target.checked })
                }
                className="h-4 w-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Show Progress Bar</label>
                <p className="text-sm text-gray-600">
                  Display completion progress to respondents
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showProgress}
                onChange={(e) =>
                  setSettings({ ...settings, showProgress: e.target.checked })
                }
                className="h-4 w-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Randomize Questions</label>
                <p className="text-sm text-gray-600">
                  Show questions in random order
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.randomizeQuestions}
                onChange={(e) =>
                  setSettings({ ...settings, randomizeQuestions: e.target.checked })
                }
                className="h-4 w-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Require Completion</label>
                <p className="text-sm text-gray-600">
                  Don't allow partial submissions
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.requireCompletion}
                onChange={(e) =>
                  setSettings({ ...settings, requireCompletion: e.target.checked })
                }
                className="h-4 w-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Collect Email</label>
                <p className="text-sm text-gray-600">
                  Request email from respondents
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.collectEmail}
                onChange={(e) =>
                  setSettings({ ...settings, collectEmail: e.target.checked })
                }
                className="h-4 w-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Collect IP Address</label>
                <p className="text-sm text-gray-600">
                  Track respondent IP addresses
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.collectIp}
                onChange={(e) =>
                  setSettings({ ...settings, collectIp: e.target.checked })
                }
                className="h-4 w-4"
              />
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="rounded-lg border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Branding</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Primary Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={branding.primaryColor}
                  onChange={(e) =>
                    setBranding({ ...branding, primaryColor: e.target.value })
                  }
                  className="h-10 w-20"
                />
                <input
                  type="text"
                  value={branding.primaryColor}
                  onChange={(e) =>
                    setBranding({ ...branding, primaryColor: e.target.value })
                  }
                  className="rounded-md border px-3 py-2"
                  placeholder="#6366f1"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Thank You Message
              </label>
              <textarea
                value={branding.customThankYouMessage}
                onChange={(e) =>
                  setBranding({ ...branding, customThankYouMessage: e.target.value })
                }
                className="w-full rounded-md border p-3"
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium">Remove MicroStack Branding</label>
                <p className="text-sm text-gray-600">
                  Available on Pro plan and above
                </p>
              </div>
              <input
                type="checkbox"
                checked={branding.removeBranding}
                onChange={(e) =>
                  setBranding({ ...branding, removeBranding: e.target.checked })
                }
                className="h-4 w-4"
                disabled
              />
            </div>
          </div>
        </div>

        {/* Share */}
        <div className="rounded-lg border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Share</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Survey Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value="https://surveys.microstack.com/s/abc123"
                  readOnly
                  className="flex-1 rounded-md border bg-gray-50 px-3 py-2"
                />
                <button className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
                  Copy
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Embed Code
              </label>
              <textarea
                value={`<iframe src="https://surveys.microstack.com/s/abc123" width="100%" height="600" frameborder="0"></iframe>`}
                readOnly
                className="w-full rounded-md border bg-gray-50 p-3 font-mono text-sm"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button className="rounded-md bg-indigo-600 px-6 py-2 text-white hover:bg-indigo-700">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
