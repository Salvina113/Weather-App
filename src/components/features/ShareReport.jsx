import { useState } from 'react';
import { FiShare2, FiImage, FiFileText, FiCheck, FiCopy, FiPrinter } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { convertTemp } from '../../utils/weather.js';
import { UNITS } from '../../config/index.js';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import Spinner from '../ui/Spinner.jsx';

// Share weather report as an image (PNG) or PDF. Also generates a shareable
// text summary and uses the Web Share API where supported.
export default function ShareReport({ data, targetRef }) {
  const { language, units } = useSettings();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  const fromUnits = data.apiUnits || units;
  const temp = convertTemp(data.current.main.temp, fromUnits, units);
  const summary = buildSummary(data, language, units);

  async function exportImage() {
    if (!targetRef?.current) return;
    setBusy(true);
    setError(null);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(targetRef.current, {
        backgroundColor: '#0b1220',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      link.download = `weather-${data.location?.name || 'report'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      setError('Could not generate image. Try the PDF option.');
    } finally {
      setBusy(false);
    }
  }

  async function exportPDF() {
    if (!targetRef?.current) return;
    setBusy(true);
    setError(null);
    try {
      const [html2canvasMod, jspdfMod] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);
      const html2canvas = html2canvasMod.default;
      const jsPDF = jspdfMod.default;
      const canvas = await html2canvas(targetRef.current, {
        backgroundColor: '#0b1220',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`weather-${data.location?.name || 'report'}.pdf`);
    } catch (e) {
      setError('Could not generate PDF.');
    } finally {
      setBusy(false);
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Aether Weather Report', text: summary });
      } catch {
        /* user cancelled */
      }
    } else {
      copyText();
    }
  }

  function copyText() {
    navigator.clipboard?.writeText(summary).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function printReport() {
    window.print();
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)} className="gap-1.5">
        <FiShare2 size={16} />
        <span className="hidden sm:inline">{t(language, 'share')}</span>
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title={t(language, 'share')} maxWidth="max-w-md">
        <div className="flex flex-col gap-3">
          <div className="glass rounded-2xl p-4 text-sm text-secondary leading-relaxed">
            <div className="font-semibold text-primary mb-1">{data.location?.name}, {data.location?.country}</div>
            {summary.split('\n').map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="primary" onClick={exportImage} disabled={busy} className="gap-2">
              <FiImage size={16} /> Image (PNG)
            </Button>
            <Button variant="primary" onClick={exportPDF} disabled={busy} className="gap-2">
              <FiFileText size={16} /> PDF
            </Button>
            <Button variant="secondary" onClick={copyText} className="gap-2">
              {copied ? <FiCheck size={16} className="text-emerald-400" /> : <FiCopy size={16} />}
              {copied ? 'Copied!' : 'Copy Text'}
            </Button>
            <Button variant="secondary" onClick={nativeShare} className="gap-2">
              <FiShare2 size={16} /> Share
            </Button>
          </div>

          <Button variant="ghost" onClick={printReport} className="gap-2 text-sm">
            <FiPrinter size={14} /> Print
          </Button>

          {busy && <Spinner size={24} label="Generating report..." />}
          {error && <p className="text-xs text-rose-400 text-center">{error}</p>}
        </div>
      </Modal>
    </>
  );
}

function buildSummary(data, lang, units) {
  const c = data.current;
  const fromUnits = data.apiUnits || units;
  const temp = convertTemp(c.main.temp, fromUnits, units);
  const feels = convertTemp(c.main.feels_like, fromUnits, units);
  const w = c.weather[0];
  const aqi = data.air?.list?.[0]?.main?.aqi;
  const lines = [
    `Condition: ${w.description}`,
    `Temperature: ${temp}${UNITS[units].temp} (feels like ${feels}${UNITS[units].temp})`,
    `Humidity: ${c.main.humidity}%`,
    `Wind: ${c.wind.speed} ${UNITS[units].speed}`,
    `Pressure: ${c.main.pressure} hPa`,
    `Visibility: ${Math.round((c.visibility || 10000) / 1000)} km`,
  ];
  if (aqi != null) lines.push(`Air Quality Index: ${aqi}`);
  const daily = data.oneCall?.daily?.[0];
  if (daily) lines.push(`Rain chance: ${Math.round((daily.pop || 0) * 100)}%`);
  lines.push(`— Shared via Aether Weather`);
  return lines.join('\n');
}
