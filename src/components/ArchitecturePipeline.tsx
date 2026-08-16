import React, { useState } from 'react';
import { 
  Mic, 
  Cpu, 
  Network, 
  Zap, 
  Layers, 
  ArrowLeft, 
  CheckCircle2, 
  ShieldCheck, 
  Info,
  Server,
  Activity,
  HardDrive
} from 'lucide-react';

export const ArchitecturePipeline: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      id: 1,
      nameAr: 'الالتقاط الصوتي بنقاء فائق',
      nameEn: 'Audio Capture Interface',
      icon: Mic,
      tech: 'RME Fireface UCX II / Dante Network',
      color: 'from-cyan-600 to-blue-600',
      badgeColor: 'text-cyan-400 bg-cyan-950 border-cyan-850',
      overview: 'استقبال صوت تلاوة الإمام مباشرة من مكسر الحرم المكي المركزي عبر كابلات Balanced XLR المعزولة ضد التداخل الكهرومغناطيسي والضجيج.',
      specifications: [
        { label: 'معدل العينات الصوتي', val: '48 kHz / 24-bit PCM' },
        { label: 'نسبة الإشارة إلى الضوضاء', val: 'SNR > 115 dB' },
        { label: 'نوع الإشارة', val: 'Balanced Dual XLR (Primary + Hot Backup)' },
        { label: 'بروتوكول النقل', val: 'Dante Digital Audio over IP (AES67)' }
      ],
      details: 'يرتبط النظام بالمسار الصوتي المباشر لميكروفونات المحراب وصحن المطاف، مع ضمان استقلالية تامة عن مكبرات الصوت العامة (7,500 سماعة) لمنع أي ارتداد صوتي أو صدى.'
    },
    {
      id: 2,
      nameAr: 'المعالجة والذكاء الاصطناعي على الحافة',
      nameEn: 'Edge AI & Whisper Inference',
      icon: Cpu,
      tech: 'Advantech ARK-3533 + Faster-Whisper int8',
      color: 'from-emerald-600 to-teal-600',
      badgeColor: 'text-emerald-400 bg-emerald-950 border-emerald-850',
      overview: 'تحويل الصوت العربي اللحظي إلى نص وقراءة مواضع سجدات التلاوة الخمس عشرة عبر نموذج Faster-Whisper المكمم (int8) المدمج في الذاكرة الحية.',
      specifications: [
        { label: 'زمن المعالجة والاستدلال', val: '< 320 ms (In-Memory Processing)' },
        { label: 'المعالج المركزي', val: 'Intel Core i7-12700TE (Fanless)' },
        { label: 'الذاكرة العشوائية', val: '32 GB DDR5 Industrial ECC' },
        { label: 'خوارزمية المطابقة', val: 'Arabic Regex Normalization + 15 Sujud DB' }
      ],
      details: 'معالجة محلية 100% (Zero Cloud Dependency) بدون أي اعتماد على الإنترنت أو السحابة، مما يضمن سرعة استجابة فائقة واستمرارية تشغيلية مطلقة.'
    },
    {
      id: 3,
      nameAr: 'الربط الشبكي الصناعي المعزول',
      nameEn: 'Industrial Network Routing',
      icon: Network,
      tech: 'Cisco Catalyst IE3300 Rugged Switch',
      color: 'from-amber-600 to-orange-600',
      badgeColor: 'text-amber-400 bg-amber-950 border-amber-850',
      overview: 'نقل أوامر التحكم المشفرة عبر شبكة افتراضية معزولة (VLAN 502) باستخدام بروتوكول Modbus TCP الصناعي وجدران حماية Cisco Firepower.',
      specifications: [
        { label: 'البروتوكول المعتمد', val: 'Modbus TCP / PROFINET' },
        { label: 'مستوى الأمان', val: 'Air-Gapped Isolated Industrial VLAN' },
        { label: 'زمن انتقال الحزمة', val: '< 2 ms' },
        { label: 'مقاومة الظروف البيئية', val: 'IP40 Metal Chassis / -40°C to +75°C' }
      ],
      details: 'عزل تام عن شبكات الإنترنت والواي فاي العام لزوار الحرم لمنع أي اختراق أو تشويش خارجي، مع التحقق اللحظي من توقيع حزم الأوامر.'
    },
    {
      id: 4,
      nameAr: 'التحكم المنطقي المبرمج المركزي',
      nameEn: 'PLC Logic & SCADA Integration',
      icon: Zap,
      tech: 'Siemens Simatic S7-1500 PLC',
      color: 'from-indigo-600 to-purple-600',
      badgeColor: 'text-indigo-400 bg-indigo-950 border-indigo-850',
      overview: 'تنفيذ منطق التشغيل والتحقق من سلامة الأوامر وتفعيل المشاهد الضوئية مع مؤقتات الحراسة (Watchdog Timers) وتكامل SCADA/BMS.',
      specifications: [
        { label: 'وحدة المعالجة المنطقية', val: 'CPU 1516-3 PN/DP' },
        { label: 'زمن دورة البرنامج', val: '< 1 ms Scan Time' },
        { label: 'التشابكات الآمنة', val: 'Interlock Logic + Heartbeat Protocol' },
        { label: 'الربط مع أنظمة الحرم', val: 'SCADA & BMS Direct Gateway' }
      ],
      details: 'المعيار الذهبي الصناعي العالمي لضمان الموثوقية (99.999%) والعمل المتواصل 24/7 على مدار العام في كافة مواسم الحج والعمرة.'
    },
    {
      id: 5,
      nameAr: 'التنفيذ البصري المعماري الموزع',
      nameEn: 'Architectural Lighting Execution',
      icon: Layers,
      tech: 'DALI-2 / DMX512 + Philips ColorGraze MX4',
      color: 'from-emerald-500 to-green-500',
      badgeColor: 'text-emerald-300 bg-emerald-950 border-emerald-850',
      overview: 'تغيير الإضاءة المعمارية لصحن المطاف والأروقة والتوسعات بلون زمردي وقور منخفض الشدة بنعومة تامة ثم العودة التلقائية للأبيض بعد 35 ثانية.',
      specifications: [
        { label: 'عدد وحدات الإضاءة المدارة', val: '120,000 وحدة LED ذكية' },
        { label: 'بروتوكول التحكم الضوئي', val: 'DMX512-A / DALI-2 Universe' },
        { label: 'تدرج السطوع', val: '16-bit Smooth Dimming (No Flicker)' },
        { label: 'تصنيف الحماية للكشافات', val: 'IP66 Waterproof & Dustproof' }
      ],
      details: 'توزيع بصري متناسق يضمن رؤية الإشارة من كافة زوايا الحرم ومصليات النساء والتوسعات العلوية دون أي توجيه مباشر للأعين أو إحداث وميض مبهر.'
    }
  ];

  const currentStepData = steps.find((s) => s.id === activeStep) || steps[0];

  return (
    <div className="space-y-6">
      
      {/* Top Title Banner */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            البنية الهندسية الشاملة
          </span>
          <span className="text-xs text-slate-400">من صوت التلاوة إلى النبضة الضوئية</span>
        </div>
        <h2 className="text-2xl font-bold text-white font-tajawal">
          المخطط الهندسي والمعماري لنظام نور السجدة الذكي
        </h2>
        <p className="text-sm text-slate-300 max-w-4xl">
          بنية تحتية صناعية موحدة تربط بين أحدث تقنيات الذكاء الاصطناعي على الحافة ووحدات التحكم الصناعي وأنظمة الإضاءة المعمارية في المسجد الحرام في زمن استجابة يقل عن 500ms.
        </p>
      </div>

      {/* 5-Step Interactive Pipeline Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {steps.map((step) => {
          const Icon = step.icon;
          const isSelected = activeStep === step.id;
          return (
            <button
              key={step.id}
              id={`pipeline-step-${step.id}`}
              onClick={() => setActiveStep(step.id)}
              className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between h-36 relative overflow-hidden group ${
                isSelected
                  ? 'bg-slate-850 border-emerald-500 shadow-xl ring-1 ring-emerald-400/80 shadow-emerald-950/60'
                  : 'bg-slate-900/90 hover:bg-slate-800/80 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white bg-gradient-to-br ${step.color} shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-950 text-slate-400 border border-slate-800">
                  0{step.id}
                </span>
              </div>

              <div className="mt-2">
                <span className={`text-xs font-bold block line-clamp-1 ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                  {step.nameAr}
                </span>
                <span className="text-[11px] text-slate-400 block truncate font-mono mt-0.5">
                  {step.tech}
                </span>
              </div>

              {isSelected && (
                <div className="absolute bottom-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Detailed Selected Step Deep Dive Card */}
      <div className="bg-slate-900/95 p-6 md:p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
        
        {/* Step Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br ${currentStepData.color} shadow-xl`}>
              <currentStepData.icon className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-400 px-2.5 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                  المرحلة 0{currentStepData.id}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {currentStepData.nameEn}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white font-tajawal mt-1">
                {currentStepData.nameAr}
              </h3>
            </div>
          </div>

          <div className="text-left bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400">
            <span className="text-slate-400 block text-[10px]">العتاد والبرمجيات:</span>
            {currentStepData.tech}
          </div>
        </div>

        {/* Description & Specs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Overview text (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-200 mb-2">الوظيفة الأساسية في المنظومة:</h4>
              <p className="text-base text-slate-300 leading-relaxed font-cairo bg-slate-950 p-4 rounded-2xl border border-slate-800/80">
                {currentStepData.overview}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-200 mb-2">الاعتمادية الهندسية والتكامل:</h4>
              <p className="text-sm text-slate-400 leading-relaxed font-cairo bg-slate-950 p-4 rounded-2xl border border-slate-800/80">
                {currentStepData.details}
              </p>
            </div>
          </div>

          {/* Technical Specs Table (5 Cols) */}
          <div className="lg:col-span-5 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              المواصفات الفنية المعتمدة
            </h4>

            <div className="space-y-2 text-xs">
              {currentStepData.specifications.map((spec, sIdx) => (
                <div
                  key={sIdx}
                  className="p-3 rounded-xl bg-slate-900 border border-slate-850 flex items-center justify-between"
                >
                  <span className="text-slate-400">{spec.label}</span>
                  <span className="font-mono font-bold text-slate-100">{spec.val}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
