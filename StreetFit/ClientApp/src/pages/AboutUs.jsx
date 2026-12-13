import { useLanguage } from '../context/LanguageContext';

export default function AboutUs() {
  const { language } = useLanguage();

  const founders = [
    { 
      name: language === 'ar' ? "زياد جمال عبدالخالق حسن" : "Zeyad Gamal Abdelkhalek Hassan", 
      role: language === 'ar' ? "مؤسس مشارك" : "Co-founder", 
      img: "/images/team/zeyad.jpg" 
    },
    { 
      name: language === 'ar' ? "روان محمد عبد الغني أحمد" : "Rawan Mohamed Abdelghany Ahmed", 
      role: language === 'ar' ? "مؤسس مشارك" : "Co-founder", 
      img: "/images/team/rawan.jpg" 
    },
    { 
      name: language === 'ar' ? "رقيه اسامه كرم لقمان" : "Rokaya Osama Karam loqman", 
      role: language === 'ar' ? "مؤسس مشارك" : "Co-founder", 
      img: "/images/team/rokaya.jpg" 
    },
    { 
      name: language === 'ar' ? "سما عصام عبد المنعم عبد العزيز غريب" : "Sama Essam Abd Elmoneem Abd ElAziz Ghreeb", 
      role: language === 'ar' ? "مؤسس مشارك" : "Co-founder", 
      img: "/images/team/sama.jpg" 
    },
    { 
      name: language === 'ar' ? "سهام حسين غانم إبراهيم" : "Seham Hussein Ghanem Ibrahim", 
      role: language === 'ar' ? "مؤسس مشارك" : "Co-founder", 
      img: "/images/team/seham.jpg" 
    }
  ];

  return (
    <div className="py-12 space-y-16">
      <section className="text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 font-heading uppercase tracking-widest">{language === 'ar' ? 'عن ' : 'About '}<span className="text-brand-500">StreetFit</span></h1>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
          {language === 'ar' 
            ? 'نحن في مهمة لتسهيل الوصول إلى اللياقة البدنية من خلال توحيد مجتمع تدريبات الشارع. بدأنا من الحدائق، لنوفر خدماتنا للعالم.' 
            : 'We are on a mission to democratize fitness by uniting the street workout community. Born from the parks, built for the world.'}
        </p>
      </section>

      <section className="bg-street-900 rounded-3xl p-8 lg:p-12 border border-street-200">
        <h2 className="text-3xl font-heading font-bold mb-12 text-center uppercase tracking-wide">{language === 'ar' ? 'تعرف على المؤسسين المشاركين' : 'Meet the Co-Founders'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-12 justify-center">
          {founders.map((founder, i) => (
            <div key={i} className={`text-center p-6 bg-[#111111] rounded-2xl border border-street-200 hover:border-brand-500 transition-all hover:-translate-y-2 shadow-lg ${i === 3 ? 'md:col-start-1 md:ml-auto md:mr-4' : ''} ${i === 4 ? 'md:col-start-2' : ''}`}>
              <div className="w-40 h-40 rounded-full mx-auto mb-6 border-4 border-brand-500 overflow-hidden shadow-[0_0_15px_rgba(204,255,0,0.3)] bg-street-900">
                <img src={founder.img} alt={founder.name} className="w-full h-full object-cover object-top" />
              </div>
              <h3 className="font-bold text-lg leading-snug mb-2 uppercase tracking-wide">{founder.name}</h3>
              <p className="text-brand-500 text-sm font-bold uppercase tracking-widest">{founder.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Street Workout Section */}
      <section className="bg-[#111111] rounded-3xl p-8 lg:p-12 border border-brand-500/30 relative overflow-hidden">
        {/* Background Decorative Element */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-brand-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-brand-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-heading font-bold mb-6 text-brand-500 uppercase tracking-wide">
            {language === 'ar' ? 'ما هي رياضة الشارع (ستريت وورك أوت)؟' : 'What is Street Workout?'}
          </h2>
          
          <div className="space-y-6 text-gray-300 text-lg leading-relaxed text-justify md:text-center">
            <p>
              {language === 'ar' 
                ? 'رياضة الشارع (Street Workout) هي حركة رياضية حديثة ومبتكرة تجمع بين الكاليسثينكس (تمارين وزن الجسم)، الجمباز، وألعاب القوى. نشأت هذه الرياضة في الحدائق العامة والمساحات المفتوحة، وتركز على بناء القوة العضلية والقدرة على التحمل باستخدام وزن الجسم فقط، بعيداً عن صالات الجيم التقليدية والأجهزة الرياضية المعقدة.' 
                : 'Street Workout is a modern and innovative fitness movement that beautifully combines calisthenics (bodyweight training), gymnastics, and athletics. Originating in public parks and outdoor spaces, it focuses on building raw muscular strength and endurance using only body weight, far away from traditional gyms and complex machinery.'}
            </p>
            <p>
              {language === 'ar'
                ? 'أكثر من مجرد رياضة، الشارع هو أسلوب حياة مجتمعي عالمي يهدف إلى تعزيز الصحة البدنية، الصلابة الذهنية، والتضامن بين الشباب. من التمارين الأساسية مثل العقلة والضغط، إلى الحركات الاستعراضية المتقدمة التي تتحدى الجاذبية الأرضية، تمنح هذه الرياضة الفرصة للرياضيين من جميع المستويات لاكتشاف قدراتهم الحقيقية وبناء أجسام قوية في أي مكان وزمان.'
                : 'More than just a sport, Street Workout is a global lifestyle and community aimed at promoting physical health, mental resilience, and youth solidarity. From fundamental exercises like pull-ups and push-ups to advanced, gravity-defying dynamics, it empowers athletes of all skill levels to discover their true capabilities and forge incredibly strong physiques anywhere, anytime.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
