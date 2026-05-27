'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTeravoxStore } from '@/store/teravox-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Printer, FileText, Download, CheckCircle2, AlertTriangle, FileDown, Loader2, FileSpreadsheet, Check, Circle, Clock, Mic } from 'lucide-react'

export default function PrintTab() {
  const { transcriptions, activeDossier } = useTeravoxStore()
  const [generating, setGenerating] = useState<'docx' | 'pdf' | null>(null)

  const allValidated = transcriptions.length > 0 && transcriptions.every(t => t.isValidated)
  const validatedCount = transcriptions.filter(t => t.isValidated).length
  const validationProgress = transcriptions.length > 0 ? Math.round((validatedCount / transcriptions.length) * 100) : 0

  const grouped = transcriptions.reduce((acc, t) => {
    const key = `${t.speakerId}-${t.speakerRole}`
    if (!acc[key]) acc[key] = { speakerRole: t.speakerRole, speakerName: t.speakerName, segments: [] }
    acc[key].segments.push(t)
    return acc
  }, {} as Record<string, { speakerRole: string; speakerName: string; segments: typeof transcriptions }>)

  const speakers = Object.values(grouped)

  const buildDocHTML = () => {
    const d = activeDossier
    const now = new Date()

    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>TERAVOX AI - ${d?.nom || 'Rapport'}</title>
<style>
  @page { size: A4; margin: 2cm 2.5cm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Times New Roman', Georgia, serif; margin: 0; padding: 40px 60px; color: #1a1a1a; line-height: 1.8; font-size: 12pt; }
  .header { text-align: center; border-bottom: 3px double #003366; padding-bottom: 20px; margin-bottom: 30px; }
  .header h1 { color: #003366; font-size: 22pt; margin: 0; letter-spacing: 2px; text-transform: uppercase; }
  .header h2 { color: #333; font-size: 13pt; margin: 8px 0 0; font-weight: normal; }
  .header .logo-text { font-size: 9pt; color: #666; margin-top: 12px; letter-spacing: 1px; }
  .info-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
  .info-table td { padding: 8px 14px; border: 1px solid #bbb; font-size: 11pt; vertical-align: top; }
  .info-table td:first-child { font-weight: bold; background: #f0f4f8; width: 180px; color: #003366; }
  .speaker-section { margin-bottom: 30px; page-break-inside: avoid; }
  .speaker-title { background: #003366; color: white; padding: 10px 20px; font-size: 12pt; font-weight: bold; margin: 0; letter-spacing: 1px; }
  .speaker-content { background: #fafafa; padding: 20px 24px; border: 1px solid #ddd; border-top: none; }
  .speaker-content p { margin: 0 0 12px; text-align: justify; font-size: 11pt; text-indent: 20px; }
  .speaker-content p:last-child { margin-bottom: 0; }
  .footer { margin-top: 50px; text-align: center; font-size: 8pt; color: #888; border-top: 1px solid #ccc; padding-top: 12px; }
  .signature { margin-top: 60px; display: flex; justify-content: space-between; }
  .signature-box { text-align: center; width: 40%; }
  .signature-line { border-top: 1px solid #333; margin-top: 50px; padding-top: 8px; font-size: 10pt; color: #333; }
</style></head><body>
<div class="header">
  <div class="logo-text">TERAVOX AI — Intelligence Artificielle pour Expertises Topographiques, Foncières et Judiciaires</div>
  <h1>PROCÈS-VERBAL D'EXPERTISE</h1>
  <h2>${d?.nom || "Rapport d'expertise"}</h2>
</div>
<table class="info-table">
  <tr><td>N° Dossier</td><td>${d?.numero || 'N/A'}</td></tr>
  <tr><td>Date d'expertise</td><td>${d?.date || now.toLocaleDateString('fr-FR')}</td></tr>
  <tr><td>Lieu</td><td>${d?.lieu || 'N/A'}</td></tr>
  <tr><td>Expert</td><td>${d?.informationsExpert || 'N/A'}</td></tr>
  <tr><td>Parties</td><td>${d?.informationsParties || 'N/A'}</td></tr>
  <tr><td>Nombre de locuteurs</td><td>${speakers.length}</td></tr>
  <tr><td>Date de génération</td><td>${now.toLocaleDateString('fr-FR')} à ${now.toLocaleTimeString('fr-FR')}</td></tr>
</table>
${speakers.map(s => `<div class="speaker-section"><h3 class="speaker-title">${s.speakerName} — ${s.speakerRole}</h3><div class="speaker-content">${s.segments.map(seg => `<p>${seg.translatedText}</p>`).join('')}</div></div>`).join('')}
<div class="signature">
  <div class="signature-box"><div class="signature-line">L'Expert</div></div>
  <div class="signature-box"><div class="signature-line">Le Greffier</div></div>
</div>
<div class="footer">Document généré automatiquement par TERAVOX AI — Plateforme d'Intelligence Artificielle pour Expertises Topographiques, Foncières et Judiciaires<br/>Ce document a valeur de procès-verbal au sens de la réglementation en vigueur.</div>
</body></html>`
  }

  const generatePDF = async () => {
    setGenerating('pdf')
    try {
      const html = buildDocHTML()
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.write(html)
        printWindow.document.close()
        printWindow.onload = () => {
          setTimeout(() => { printWindow.print() }, 500)
        }
        setTimeout(() => { try { printWindow.print() } catch {} }, 1500)
      }
    } catch (error) { console.error('PDF generation error:', error) }
    await new Promise(r => setTimeout(r, 1000))
    setGenerating(null)
  }

  const generateDOCX = async () => {
    setGenerating('docx')
    try {
      const html = buildDocHTML()
      const wordHTML = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office"
              xmlns:w="urn:schemas-microsoft-com:office:word"
              xmlns="http://www.w3.org/TR/REC-html40">
        <head>
          <meta charset="utf-8">
          <title>TERAVOX AI - ${activeDossier?.nom || 'Rapport'}</title>
          <!--[if gte mso 9]>
          <xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml>
          <![endif]-->
          <style>
            @page { size: A4; margin: 2cm 2.5cm; }
            body { font-family: 'Times New Roman', Georgia, serif; color: #1a1a1a; line-height: 1.8; font-size: 12pt; }
            .header { text-align: center; border-bottom: 3px double #003366; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { color: #003366; font-size: 22pt; margin: 0; letter-spacing: 2px; text-transform: uppercase; }
            .header h2 { color: #333; font-size: 13pt; margin: 8px 0 0; font-weight: normal; }
            .header .logo-text { font-size: 9pt; color: #666; margin-top: 12px; letter-spacing: 1px; }
            .info-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .info-table td { padding: 8px 14px; border: 1px solid #bbb; font-size: 11pt; vertical-align: top; }
            .info-table td:first-child { font-weight: bold; background: #f0f4f8; width: 180px; color: #003366; }
            .speaker-section { margin-bottom: 30px; }
            .speaker-title { background: #003366; color: white; padding: 10px 20px; font-size: 12pt; font-weight: bold; margin: 0; letter-spacing: 1px; }
            .speaker-content { background: #fafafa; padding: 20px 24px; border: 1px solid #ddd; border-top: none; }
            .speaker-content p { margin: 0 0 12px; text-align: justify; font-size: 11pt; text-indent: 20px; }
            .speaker-content p:last-child { margin-bottom: 0; }
            .footer { margin-top: 50px; text-align: center; font-size: 8pt; color: #888; border-top: 1px solid #ccc; padding-top: 12px; }
            .signature { margin-top: 60px; }
            .signature-box { text-align: center; width: 40%; display: inline-block; }
            .signature-line { border-top: 1px solid #333; margin-top: 50px; padding-top: 8px; font-size: 10pt; color: #333; }
          </style>
        </head>
        <body>${html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || html}</body>
        </html>
      `
      const blob = new Blob([wordHTML], { type: 'application/msword' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${activeDossier?.nom || 'TERAVOX'}_rapport_${new Date().toISOString().slice(0,10)}.doc`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) { console.error('DOCX generation error:', error) }
    await new Promise(r => setTimeout(r, 1000))
    setGenerating(null)
  }

  const generateHTML = async () => {
    try {
      const html = buildDocHTML()
      const blob = new Blob([html], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${activeDossier?.nom || 'TERAVOX'}_rapport_${new Date().toISOString().slice(0,10)}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) { console.error('HTML generation error:', error) }
  }

  // Progress checklist items
  const checklist = [
    { label: 'Audio enregistré', done: transcriptions.length > 0, icon: <Mic className="w-4 h-4" /> },
    { label: 'Transcription traitée', done: transcriptions.length > 0, icon: <FileText className="w-4 h-4" /> },
    { label: 'Transcriptions validées', done: allValidated && transcriptions.length > 0, icon: <CheckCircle2 className="w-4 h-4" /> },
    { label: 'Document prêt', done: allValidated && transcriptions.length > 0, icon: <Printer className="w-4 h-4" /> },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-sm sm:text-base md:text-lg font-bold font-heading text-gradient-primary flex items-center gap-2 sm:gap-3">
          <Printer className="w-4 h-4 sm:w-6 sm:h-6 text-[#00b4ff]" />Impression
        </h1>
        <p className="text-[11px] sm:text-xs text-[#c0c0c0]/50 mt-1">Générez des documents professionnels pour vos expertises</p>
      </div>

      {/* Validation progress bar */}
      {transcriptions.length > 0 && (
        <Card className="glass-card-premium rounded-2xl">
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-[#c0c0c0]/60">Progression de validation</span>
              <span className="text-sm font-semibold text-[#00b4ff]">{validationProgress}%</span>
            </div>
            <div className="h-2 bg-[#0a1628] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: allValidated ? 'linear-gradient(90deg, #10b981, #34d399)' : 'linear-gradient(90deg, #0066ff, #00b4ff, #8b5cf6)' }}
                initial={{ width: 0 }}
                animate={{ width: `${validationProgress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <div className="flex items-center justify-between mt-3 text-xs text-[#c0c0c0]/40">
              <span>{validatedCount} validée{validatedCount > 1 ? 's' : ''}</span>
              <span>{transcriptions.length - validatedCount} en attente</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Warning */}
      {!allValidated && transcriptions.length > 0 && (
        <Card className="glass-card-premium border-yellow-500/30 rounded-2xl">
          <CardContent className="flex items-center gap-3 py-4">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
              <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0" />
            </motion.div>
            <div>
              <p className="text-sm text-yellow-400/80">Certaines transcriptions ne sont pas encore validées.</p>
              <p className="text-xs text-yellow-400/50 mt-1">Il est recommandé de valider toutes les transcriptions avant de générer les documents.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {transcriptions.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
          <motion.div
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-[#00b4ff]/5 flex items-center justify-center"
            animate={{ boxShadow: ['0 0 0 0 rgba(0,180,255,0.1)', '0 0 0 20px rgba(0,180,255,0)', '0 0 0 0 rgba(0,180,255,0.1)'] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Printer className="w-12 h-12 text-[#00b4ff]/30" />
          </motion.div>
          <h3 className="text-sm sm:text-base font-semibold font-heading text-[#c0c0c0]/60 mb-2">Aucun document à générer</h3>
          <p className="text-sm text-[#c0c0c0]/40">Traitez des audios et validez les transcriptions pour générer des documents</p>
        </motion.div>
      ) : (
        <>
          {/* Document preview card */}
          <Card className="glass-card-premium rounded-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#00b4ff]" />
                Aperçu du document
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeDossier && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  {[
                    { label: 'N° Dossier', value: activeDossier.numero },
                    { label: 'Nom', value: activeDossier.nom },
                    { label: 'Date', value: activeDossier.date },
                    { label: 'Lieu', value: activeDossier.lieu || 'Non défini' },
                    { label: 'Locuteurs', value: `${new Set(transcriptions.map(t => t.speakerId)).size}` },
                    { label: 'Segments', value: `${transcriptions.length}` },
                  ].map((item, i) => (
                    <div key={i} className="p-2 rounded-xl bg-[#0a1628]/40">
                      <span className="text-[#c0c0c0]/40 text-xs">{item.label}</span>
                      <p className="text-white font-medium">{item.value}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="divider-glow" />
              <div>
                <p className="text-xs text-[#c0c0c0]/40 mb-2">Contenu par locuteur :</p>
                {speakers.map((g, i) => (
                  <div key={i} className="flex items-center gap-2 py-1.5 px-2 rounded-xl hover:bg-[#00b4ff]/5 transition-colors">
                    <Badge variant="outline" className="text-[10px] bg-[#00b4ff]/5 text-[#00b4ff]/60 border-[#00b4ff]/20 rounded-xl">{g.speakerRole}</Badge>
                    <span className="text-sm text-[#e0e0e0]/60">{g.speakerName}</span>
                    <span className="text-xs text-[#c0c0c0]/30 ml-auto">{g.segments.length} segment{g.segments.length > 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Progress checklist */}
          <Card className="glass-card-premium rounded-2xl">
            <CardContent className="py-4">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                {checklist.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs transition-all ${item.done ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-[#0a1628]/40 text-[#c0c0c0]/40 border border-[#00b4ff]/10'}`}>
                      {item.done ? <Check className="w-3 h-3" /> : <Circle className="w-3 h-3" />}
                      <span>{item.label}</span>
                    </div>
                    {i < checklist.length - 1 && (
                      <div className="w-4 h-[1px] bg-[#00b4ff]/10" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Export cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Word Document */}
            <motion.div whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}>
              <Card className="glass-card-premium border-blue-500/20 cursor-pointer group rounded-2xl" onClick={generateDOCX}>
                <CardContent className="py-8 flex flex-col items-center gap-4">
                  <motion.div
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors border border-blue-500/10"
                    whileHover={{ rotate: [0, -5, 5, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    {generating === 'docx' ? <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400 animate-spin" /> : <FileDown className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400" />}
                  </motion.div>
                  <div className="text-center">
                    <h3 className="text-sm sm:text-base font-semibold font-heading text-white">Document Word</h3>
                    <p className="text-sm text-[#c0c0c0]/40">Format .DOC modifiable</p>
                  </div>
                  <Button className="bg-blue-500/80 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 rounded-xl">
                    <Download className="w-4 h-4 mr-2" />Télécharger DOC
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* PDF Document */}
            <motion.div whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}>
              <Card className="glass-card-premium border-red-500/20 cursor-pointer group rounded-2xl" onClick={generatePDF}>
                <CardContent className="py-8 flex flex-col items-center gap-4">
                  <motion.div
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-red-500/10 flex items-center justify-center group-hover:bg-red-500/20 transition-colors border border-red-500/10"
                    whileHover={{ rotate: [0, -5, 5, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    {generating === 'pdf' ? <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-red-400 animate-spin" /> : <Printer className="w-6 h-6 sm:w-8 sm:h-8 text-red-400" />}
                  </motion.div>
                  <div className="text-center">
                    <h3 className="text-sm sm:text-base font-semibold font-heading text-white">Document PDF</h3>
                    <p className="text-sm text-[#c0c0c0]/40">Format imprimable</p>
                  </div>
                  <Button className="bg-red-500/80 hover:bg-red-500 text-white shadow-lg shadow-red-500/20 rounded-xl">
                    <Printer className="w-4 h-4 mr-2" />Générer PDF
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* HTML Document */}
            <motion.div whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}>
              <Card className="glass-card-premium border-green-500/20 cursor-pointer group rounded-2xl" onClick={generateHTML}>
                <CardContent className="py-8 flex flex-col items-center gap-4">
                  <motion.div
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-green-500/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors border border-green-500/10"
                    whileHover={{ rotate: [0, -5, 5, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <FileSpreadsheet className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" />
                  </motion.div>
                  <div className="text-center">
                    <h3 className="text-sm sm:text-base font-semibold font-heading text-white">Fichier HTML</h3>
                    <p className="text-sm text-[#c0c0c0]/40">Format web universel</p>
                  </div>
                  <Button className="bg-green-500/80 hover:bg-green-500 text-white shadow-lg shadow-green-500/20 rounded-xl">
                    <Download className="w-4 h-4 mr-2" />Télécharger HTML
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Ready status */}
          <Card className={`glass-card-premium rounded-2xl ${allValidated ? 'border-green-500/30' : 'border-[#00b4ff]/10'}`}>
            <CardContent className="flex items-center gap-3 py-3">
              {allValidated ? (
                <><motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}><CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" /></motion.div><p className="text-sm text-green-400/80">Toutes les transcriptions sont validées — Documents prêts</p></>
              ) : (
                <><Clock className="w-5 h-5 text-yellow-400 shrink-0" /><p className="text-sm text-yellow-400/80">{transcriptions.filter(t => !t.isValidated).length} transcription(s) non validée(s)</p></>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
