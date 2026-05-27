'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BookOpen, FolderOpen, Mic, FileText, Eye, Printer, CheckCircle2,
  ChevronRight, Lightbulb, ArrowRight, Users, Languages, Brain, Shield,
  ChevronDown
} from 'lucide-react'

const steps = [
  {
    id: 1,
    title: 'Créer un dossier de travail',
    icon: <FolderOpen className="w-5 h-5" />,
    gradient: 'from-blue-500 to-blue-600',
    bgGradient: 'from-blue-500/10 via-blue-600/5 to-transparent',
    borderColor: 'border-l-blue-500',
    iconColor: 'text-blue-400',
    numberBg: 'from-blue-500 to-blue-700',
    description: 'Le dossier de travail est le point de départ de toute expertise dans TERAVOX AI. Il contient toutes les informations relatives à votre mission d\'expertise topographique, foncière ou judiciaire.',
    details: [
      'Cliquez sur l\'onglet "Dossier" dans le menu latéral',
      'Appuyez sur le bouton "Nouveau dossier" pour créer un dossier',
      'Remplissez les informations obligatoires : numéro du dossier (génération automatique possible), nom du dossier, date et lieu de l\'expertise',
      'Ajoutez les informations des parties (demandeur, défendeur, témoins) et de l\'expert',
      'L\'historique du dossier permet de consigner les événements clés',
      'Sélectionnez un dossier en cliquant dessus pour le définir comme dossier actif — c\'est dans ce dossier que vos audios seront enregistrés'
    ]
  },
  {
    id: 2,
    title: 'Enregistrer ou importer un audio',
    icon: <Mic className="w-5 h-5" />,
    gradient: 'from-red-500 to-rose-600',
    bgGradient: 'from-red-500/10 via-rose-600/5 to-transparent',
    borderColor: 'border-l-red-500',
    iconColor: 'text-red-400',
    numberBg: 'from-red-500 to-rose-700',
    description: 'C\'est ici que vous capturez les déclarations verbales recueillies sur le terrain. TERAVOX AI supporte l\'enregistrement direct ou l\'import de fichiers audio depuis votre téléphone ou enregistreur.',
    details: [
      'Assurez-vous d\'avoir sélectionné un dossier de travail actif au préalable',
      'Cliquez sur "Enregistrer" pour utiliser le microphone de votre appareil, ou "Importer un audio" pour charger un fichier existant',
      'AVANT chaque enregistrement ou import, le système vous demandera obligatoirement : "Qui est le locuteur principal ?"',
      'Choisissez le rôle du locuteur : Expert, Demandeur, Défendeur, Témoin, Conseiller, ou Autre (avec titre personnalisé)',
      'Formats supportés : MP3, WAV, OGG, M4A, AAC, FLAC, AMR — jusqu\'à 4 heures d\'audio',
      'L\'audio est automatiquement sauvegardé dans le dossier et le traitement IA démarre immédiatement'
    ]
  },
  {
    id: 3,
    title: 'Traitement IA automatique',
    icon: <Brain className="w-5 h-5" />,
    gradient: 'from-purple-500 to-violet-600',
    bgGradient: 'from-purple-500/10 via-violet-600/5 to-transparent',
    borderColor: 'border-l-purple-500',
    iconColor: 'text-purple-400',
    numberBg: 'from-purple-500 to-violet-700',
    description: 'Une fois l\'audio importé, l\'intelligence artificielle de TERAVOX AI prend le relais. Le système effectue automatiquement une chaîne de traitement avancée pour transformer votre audio en texte exploitable.',
    details: [
      'Nettoyage audio : l\'IA supprime les bruits parasites (vent, motos, circulation, bruits de chantier, saturation du micro)',
      'Isolation de la voix : la voix du locuteur principal est isolée et amplifiée pour une meilleure compréhension',
      'Transcription : le système transcrit fidèlement la parole en français, sans modification ni résumé',
      'Correction IA : le texte est automatiquement corrigé et amélioré par une intelligence artificielle spécialisée (ponctuation, orthographe, terminologie juridique et foncière)',
      'Le traitement peut prendre quelques minutes selon la durée de l\'audio'
    ]
  },
  {
    id: 4,
    title: 'Consulter les transcriptions',
    icon: <FileText className="w-5 h-5" />,
    gradient: 'from-emerald-500 to-green-600',
    bgGradient: 'from-emerald-500/10 via-green-600/5 to-transparent',
    borderColor: 'border-l-emerald-500',
    iconColor: 'text-emerald-400',
    numberBg: 'from-emerald-500 to-green-700',
    description: 'L\'onglet Transcriptions affiche les résultats générés par l\'intelligence artificielle, organisés automatiquement par locuteur pour une lecture claire et structurée.',
    details: [
      'Les transcriptions sont regroupées par locuteur : Demandeur, Expert, Défendeur, Témoin, Conseiller',
      'Chaque section affiche le texte traduit en français de manière fidèle',
      'La langue de transcription (Français) est indiquée pour chaque segment',
      'Si des corrections ont été apportées par l\'IA, vous pouvez consulter le texte brut original en dépliant la section "Voir la transcription brute"',
      'Les statistiques en haut de page vous donnent une vue d\'ensemble : nombre de locuteurs, segments validés, en attente',
      'Cette organisation par locuteur est conçue pour préparer directement les procès-verbaux et rapports d\'expertise'
    ]
  },
  {
    id: 5,
    title: 'Visualiser, corriger et valider',
    icon: <Eye className="w-5 h-5" />,
    gradient: 'from-cyan-500 to-teal-600',
    bgGradient: 'from-cyan-500/10 via-teal-600/5 to-transparent',
    borderColor: 'border-l-cyan-500',
    iconColor: 'text-cyan-400',
    numberBg: 'from-cyan-500 to-teal-700',
    description: 'Avant de générer les documents finaux, il est essentiel de relire et valider les transcriptions. L\'onglet Visualisation vous permet de corriger les erreurs éventuelles et de certifier l\'exactitude du contenu.',
    details: [
      'Cliquez sur l\'icône crayon pour modifier le texte d\'un segment',
      'Après modification, le segment est marqué comme "Modifié"',
      'Cliquez sur l\'icône coche pour valider un segment — il sera alors marqué "Validé"',
      'Vous pouvez invalider un segment précédemment validé en cliquant à nouveau sur la coche',
      'Le bouton "Réinitialiser" permet de revenir au texte original généré par l\'IA',
      'Le mode "Aperçu document" affiche le rendu final tel qu\'il apparaîtra dans les documents imprimés',
      'Il est fortement recommandé de valider toutes les transcriptions avant de passer à l\'impression'
    ]
  },
  {
    id: 6,
    title: 'Imprimer les documents',
    icon: <Printer className="w-5 h-5" />,
    gradient: 'from-orange-500 to-amber-600',
    bgGradient: 'from-orange-500/10 via-amber-600/5 to-transparent',
    borderColor: 'border-l-orange-500',
    iconColor: 'text-orange-400',
    numberBg: 'from-orange-500 to-amber-700',
    description: 'L\'onglet Impression permet de générer des documents professionnels prêts à être utilisés dans les procédures administratives et judiciaires. Les documents sont structurés selon les normes des expertises topographiques.',
    details: [
      'Vérifiez l\'aperçu du document qui résume les informations du dossier et les locuteurs',
      'Cliquez sur "Générer DOCX" pour télécharger un document Word modifiable',
      'Cliquez sur "Générer PDF" pour ouvrir un document PDF imprimable dans un nouvel onglet',
      'Les documents contiennent : titre, numéro de dossier, date, lieu, expert, parties, contenu organisé par locuteur',
      'La mise en page est professionnelle et adaptée aux exigences judiciaires',
      'Si des transcriptions ne sont pas encore validées, un avertissement vous invitera à les vérifier d\'abord'
    ]
  }
]

const faqs = [
  {
    q: 'Quelle langue TERAVOX AI peut-il comprendre ?',
    a: 'TERAVOX AI comprend et transcrit exclusivement le Français. Le système est optimisé pour la reconnaissance vocale en français avec une correction IA avancée, incluant la terminologie juridique, foncière et topographique du Bénin.'
  },
  {
    q: 'Les transcriptions sont-elles fidèles aux propos tenus ?',
    a: 'Oui. Le système transcrit exactement ce qui est dit en français sans inventer, résumer ou modifier les phrases. L\'IA corrige uniquement les erreurs de reconnaissance vocale, la ponctuation et l\'orthographe, tout en conservant intégralement le sens et le ton original.'
  },
  {
    q: 'Combien de temps dure le traitement d\'un audio ?',
    a: 'Le temps de traitement dépend de la durée de l\'audio et de la qualité sonore. En général, comptez quelques minutes pour un audio standard. Les audios plus longs ou de mauvaise qualité peuvent nécessiter plus de temps de nettoyage.'
  },
  {
    q: 'Puis-je modifier les transcriptions après traitement ?',
    a: 'Absolument. L\'onglet Visualisation permet de modifier, corriger et valider chaque segment de transcription. Vous pouvez toujours revenir au texte original si besoin.'
  },
  {
    q: 'Comment choisir le bon locuteur avant un enregistrement ?',
    a: 'Le système vous demande systématiquement d\'identifier le locuteur principal avant chaque enregistrement ou import. Choisissez le rôle qui correspond à la personne qui parle principalement dans l\'audio : Expert, Demandeur, Défendeur, Témoin, Conseiller, ou Autre.'
  }
]

const workflowSteps = [
  { label: 'Créer un dossier', color: 'from-blue-500 to-blue-600' },
  { label: 'Enregistrer audio', color: 'from-red-500 to-rose-600' },
  { label: 'Traitement IA', color: 'from-purple-500 to-violet-600' },
  { label: 'Consulter transcriptions', color: 'from-emerald-500 to-green-600' },
  { label: 'Valider', color: 'from-cyan-500 to-teal-600' },
  { label: 'Imprimer', color: 'from-orange-500 to-amber-600' },
]

export default function GuideTab() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-sm sm:text-base md:text-lg font-bold font-heading flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#00b4ff]/20 to-[#8b5cf6]/10 flex items-center justify-center border border-[#00b4ff]/20">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#00b4ff]" />
          </div>
          <span className="text-gradient-primary">Guide d&apos;utilisation</span>
        </h1>
        <p className="text-[11px] sm:text-xs text-[#c0c0c0]/50 mt-2 ml-[44px]">
          Apprenez à utiliser TERAVOX AI étape par étape
        </p>
      </motion.div>

      {/* Introduction */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
      >
        <Card className="glass-card-premium rounded-2xl border-[#00b4ff]/15">
          <CardContent className="py-6">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#0066ff]/20 to-[#8b5cf6]/10 flex items-center justify-center border border-[#00b4ff]/20 animate-pulse-glow">
                <Lightbulb className="w-6 h-6 text-[#00b4ff]" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-semibold font-heading text-white mb-2">Bienvenue dans TERAVOX AI</h3>
                <p className="text-sm text-[#c0c0c0]/60 leading-relaxed">
                  TERAVOX AI est la première plateforme d&apos;intelligence artificielle africaine dédiée aux expertises topographiques, foncières et judiciaires. Elle vous permet de transformer automatiquement des enregistrements vocaux terrain en documents professionnels exploitables dans les procédures administratives et judiciaires. Suivez ce guide pour maîtriser la plateforme en quelques minutes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key features */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: <Brain className="w-5 h-5" />, label: 'Transcription IA', color: 'text-purple-400', bg: 'from-purple-500/10 to-purple-600/5', border: 'border-purple-500/15' },
            { icon: <Languages className="w-5 h-5" />, label: 'Français optimisé', color: 'text-emerald-400', bg: 'from-emerald-500/10 to-emerald-600/5', border: 'border-emerald-500/15' },
            { icon: <Users className="w-5 h-5" />, label: 'Multi-locuteurs', color: 'text-blue-400', bg: 'from-blue-500/10 to-blue-600/5', border: 'border-blue-500/15' },
            { icon: <Shield className="w-5 h-5" />, label: 'Données sécurisées', color: 'text-cyan-400', bg: 'from-cyan-500/10 to-cyan-600/5', border: 'border-cyan-500/15' },
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.06, duration: 0.4 }}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-gradient-to-b from-[#0f2847]/60 to-[#0a1628]/80 border border-[#00b4ff]/10 hover:border-[#00b4ff]/25 hover:shadow-lg hover:shadow-[#00b4ff]/5 transition-all duration-300 cursor-default"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.bg} flex items-center justify-center ${f.color}`}>
                {f.icon}
              </div>
              <span className="text-xs text-[#c0c0c0]/60 text-center font-medium">{f.label}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="divider-glow" />

      {/* Steps */}
      <div className="space-y-5">
        <h2 className="text-sm sm:text-base font-semibold font-heading text-white flex items-center gap-2">
          <span className="text-gradient-primary">Étapes d&apos;utilisation</span>
        </h2>

        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 + index * 0.1, duration: 0.5, ease: 'easeOut' }}
          >
            <Card className={`glass-card-premium rounded-2xl bg-gradient-to-r ${step.bgGradient} border-l-4 ${step.borderColor}`}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-4">
                  {/* Numbered step indicator with gradient circle */}
                  <div className={`shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br ${step.numberBg} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                    {step.id}
                  </div>
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br ${step.gradient} flex items-center justify-center ${step.iconColor} shadow-md`}>
                      {step.icon}
                    </div>
                    <div>
                      <span className="text-xs text-[#c0c0c0]/40 block font-medium uppercase tracking-wider">Étape {step.id}</span>
                      <span className={`text-sm sm:text-base font-semibold ${step.iconColor}`}>{step.title}</span>
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-[#c0c0c0]/60 leading-relaxed pl-3 sm:pl-[56px]">
                  {step.description}
                </p>
                <ul className="space-y-2 pl-3 sm:pl-[56px]">
                  {step.details.map((detail, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 + i * 0.03, duration: 0.3 }}
                      className="flex items-start gap-2 text-sm text-[#e0e0e0]/70"
                    >
                      <ChevronRight className={`w-4 h-4 shrink-0 mt-0.5 ${step.iconColor}`} />
                      <span className="leading-relaxed">{detail}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="divider-glow" />

      {/* Workflow summary - Visual timeline */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
      >
        <Card className="glass-card-premium rounded-2xl border-[#00b4ff]/15">
          <CardContent className="py-6">
            <h3 className="text-sm sm:text-base font-semibold font-heading text-white mb-5 flex items-center gap-2">
              <ArrowRight className="w-5 h-5 text-[#00b4ff]" />
              Résumé du flux de travail
            </h3>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 justify-center">
              {workflowSteps.map((step, i) => (
                <div key={i} className="flex sm:flex-col items-center gap-2 sm:gap-0">
                  <div className="flex items-center gap-2 sm:gap-0">
                    <div className={`px-4 py-2 rounded-xl bg-gradient-to-r ${step.color} text-white text-xs font-semibold shadow-lg whitespace-nowrap`}>
                      {step.label}
                    </div>
                    {i < workflowSteps.length - 1 && (
                      <div className="hidden sm:flex items-center px-2">
                        <div className="w-6 h-[2px] bg-gradient-to-r from-[#00b4ff]/40 to-[#8b5cf6]/40" />
                        <ArrowRight className="w-4 h-4 text-[#00b4ff]/60 shrink-0" />
                        <div className="w-6 h-[2px] bg-gradient-to-r from-[#8b5cf6]/40 to-[#00b4ff]/40" />
                      </div>
                    )}
                  </div>
                  {i < workflowSteps.length - 1 && (
                    <div className="flex sm:hidden items-center">
                      <ArrowRight className="w-4 h-4 text-[#00b4ff]/60 rotate-90" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="divider-glow" />

      {/* FAQ - Expandable cards */}
      <div className="space-y-3">
        <h2 className="text-sm sm:text-base font-semibold font-heading text-white flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#00b4ff]" />
          <span className="text-gradient-primary">Questions fréquentes</span>
        </h2>

        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 + index * 0.05, duration: 0.4 }}
          >
            <Card
              className="glass-card-premium rounded-2xl border-[#00b4ff]/10 cursor-pointer hover:border-[#00b4ff]/25 transition-all duration-300"
              onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
            >
              <CardContent className="py-4">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-sm font-semibold text-[#00b4ff] flex-1">{faq.q}</h4>
                  <motion.div
                    animate={{ rotate: expandedFaq === index ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="w-4 h-4 text-[#00b4ff]/60 shrink-0" />
                  </motion.div>
                </div>
                <AnimatePresence>
                  {expandedFaq === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 mt-3 border-t border-[#00b4ff]/10">
                        <p className="text-sm text-[#c0c0c0]/60 leading-relaxed">{faq.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="divider-glow" />

      {/* Contact */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        <Card className="glass-card-premium rounded-2xl border-[#00b4ff]/15">
          <CardContent className="py-5 text-center">
            <p className="text-sm text-[#c0c0c0]/50">
              Besoin d&apos;aide supplémentaire ? Consultez l&apos;onglet <strong className="text-gradient-primary">À propos</strong> pour contacter le concepteur.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
