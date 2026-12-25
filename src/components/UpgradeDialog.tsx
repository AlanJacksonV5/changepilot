import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  KeyRound,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { activateLicense, isLicenseActivationConfigured } from "../lib/license";
import { Modal } from "./Modal";

interface UpgradeDialogProps {
  onClose: () => void;
  onActivated: (instanceId?: string) => void;
  onDevUnlock: () => void;
}

export function UpgradeDialog({
  onClose,
  onActivated,
  onDevUnlock,
}: UpgradeDialogProps) {
  const [showLicense, setShowLicense] = useState(false);
  const [licenseKey, setLicenseKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const checkoutUrl = import.meta.env.VITE_PRO_CHECKOUT_URL as string | undefined;
  const price = (import.meta.env.VITE_PRO_PRICE as string | undefined) || "$19";
  const licenseActivationConfigured = isLicenseActivationConfigured();

  const activate = async (event: FormEvent) => {
    event.preventDefault();
    if (!licenseKey.trim()) return;
    setBusy(true);
    setError("");
    try {
      const instanceId = await activateLicense(licenseKey);
      onActivated(instanceId);
    } catch (activationError) {
      setError(
        activationError instanceof Error
          ? activationError.message
          : "Activation failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Run every scope change without the admin drag"
      description="Keep client projects, pricing, and approvals in one calm workspace."
      onClose={onClose}
    >
      <div className="modal-body upgrade-body">
        <div className="upgrade-price-row">
          <div>
            <span className="upgrade-price">{price}</span>
            <span className="upgrade-price-note">one-time founding license</span>
          </div>
          <span className="plan-badge">PRO</span>
        </div>
        <ul className="feature-list">
          <li><Check size={17} /> Unlimited client projects</li>
          <li><Check size={17} /> Custom payment and approval terms</li>
          <li><Check size={17} /> No ChangePilot branding on exported PDFs</li>
          <li><Check size={17} /> Support the next generation of request templates</li>
        </ul>

        {checkoutUrl ? (
          <a
            className="button button-primary button-full"
            href={checkoutUrl}
            target="_blank"
            rel="noreferrer"
          >
            Get Pro license <ArrowUpRight size={17} />
          </a>
        ) : (
          <div className="checkout-pending">
            <LockKeyhole size={17} />
            <p>
              Online checkout is not connected yet. Apply for a paid pilot and
              we will confirm the scope, price, and setup before payment.
            </p>
          </div>
        )}

        {!checkoutUrl && (
          <a
            className="button button-secondary button-full"
            href="./pilot.html?utm_source=app&utm_medium=paywall&utm_campaign=paid_pilot"
          >
            Apply for a paid pilot <ArrowUpRight size={17} />
          </a>
        )}

        {licenseActivationConfigured && (
          <button
            type="button"
            className="text-button license-toggle"
            onClick={() => setShowLicense((visible) => !visible)}
          >
            <KeyRound size={15} /> Already have a license key?
          </button>
        )}

        {licenseActivationConfigured && showLicense && (
          <form className="license-form" onSubmit={activate}>
            <label className="field">
              <span>License key</span>
              <input
                value={licenseKey}
                onChange={(event) => setLicenseKey(event.target.value)}
                placeholder="XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
                autoComplete="off"
              />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button
              type="submit"
              className="button button-secondary button-full"
              disabled={busy || !licenseKey.trim()}
            >
              {busy ? "Activating..." : "Activate Pro"}
            </button>
          </form>
        )}

        {import.meta.env.DEV && (
          <button
            type="button"
            className="dev-preview-button"
            onClick={onDevUnlock}
          >
            <Sparkles size={14} /> Enable Pro preview for local development
          </button>
        )}
      </div>
    </Modal>
  );
}
