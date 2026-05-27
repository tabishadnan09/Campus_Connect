import React from 'react';

const TopRecruiters = () => {
  // Company data - text only, no images
  const companies = [
    // Row 1 - 10 companies
    'Tata Consultancy Services (TCS)',
    'Infosys',
    'Wipro',
    'Amazon',
    'Persistent Systems',
    'HCL Technologies',
    'Tech Mahindra',
    'GlobalLogic',
    'Mphasis',
    'Zensar Technologies',
    // Row 2 - Next 10 companies
    'ICICI Bank',
    'Union Bank of India',
    'State Bank of India (SBI)',
    'Max Life Insurance',
    'ICICI Lombard',
    'L&T Infotech (LTI)',
    'Havells',
    'Genpact',
    'FedEx Express',
    'Byju\'s'
  ];

  // Split companies into two rows
  const row1Companies = companies.slice(0, 10);
  const row2Companies = companies.slice(10, 20);

  // Company card component
  const CompanyCard = ({ companyName, isRow1 }) => (
    <div className={`flex-shrink-0 px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-110 border backdrop-blur-md relative overflow-hidden group ${
      isRow1 
        ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 border-blue-300/50 hover:border-blue-400 text-white shadow-blue-500/25' 
        : 'bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600 border-purple-300/50 hover:border-purple-400 text-white shadow-purple-500/25'
    }`}>
      {/* Shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
      
      <span className="font-bold text-base md:text-lg whitespace-nowrap relative z-10 drop-shadow-lg">
        {companyName}
      </span>
    </div>
  );

  return (
    <section className="py-20 bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>
      
      <div className="container relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
              Top Recruiters
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Leading global companies that trust our talent and regularly recruit from our campus
          </p>
          <div className="w-32 h-1.5 bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 mx-auto mt-6 rounded-full shadow-lg shadow-cyan-500/25"></div>
        </div>

        {/* Row 1 - Left to Right Animation */}
        <div className="mb-12 overflow-hidden">
          <div className="flex space-x-6 animate-scroll-left">
            {[...row1Companies, ...row1Companies].map((company, index) => (
              <CompanyCard 
                key={`row1-${index}`} 
                companyName={company} 
                isRow1={true}
              />
            ))}
          </div>
        </div>

        {/* Row 2 - Right to Left Animation */}
        <div className="overflow-hidden">
          <div className="flex space-x-6 animate-scroll-right">
            {[...row2Companies, ...row2Companies].map((company, index) => (
              <CompanyCard 
                key={`row2-${index}`} 
                companyName={company} 
                isRow1={false}
              />
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll-left {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @keyframes scroll-right {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }

        .animate-scroll-left {
          animation: scroll-left 15s linear infinite;
        }

        .animate-scroll-right {
          animation: scroll-right 15s linear infinite;
        }

        .animate-scroll-left:hover,
        .animate-scroll-right:hover {
          animation-play-state: paused;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .animate-scroll-left {
            animation: scroll-left 12s linear infinite;
          }
          .animate-scroll-right {
            animation: scroll-right 12s linear infinite;
          }
        }

        @media (max-width: 480px) {
          .animate-scroll-left {
            animation: scroll-left 10s linear infinite;
          }
          .animate-scroll-right {
            animation: scroll-right 10s linear infinite;
          }
        }
      `}</style>
    </section>
  );
};

export default TopRecruiters;
