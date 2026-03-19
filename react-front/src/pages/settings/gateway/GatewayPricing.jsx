import React from 'react';

export default function GatewayPricing({ onShowLogin, userLanguage }) {
  return (
    <div className="animate-fade-in text-center py-5">
      <div className="mb-4">
        <span style={{ fontSize: '4rem' }}>🌐</span>
      </div>
      <h2 className="mb-3" style={{ fontWeight: 700 }}>Unlock Your Home with Gladys Plus</h2>
      <p className="lead text-muted mb-5 mx-auto" style={{ maxWidth: '600px' }}>
        Get encrypted remote access, end-to-end encrypted backups, and daily AI summaries - while supporting Open Source.
      </p>

      <div className="row g-4 mb-5 text-left text-start mx-auto" style={{ maxWidth: '800px' }}>
        {[
          { title: 'Secure Remote Access', desc: 'Control your home from anywhere without port forwarding. 100% end-to-end encrypted.', icon: '🛡️' },
          { title: 'Encrypted Backups', desc: 'Automatically back up your configuration and database to our secure cloud.', icon: '💾' },
          { title: 'AI Assistant', desc: 'Get a daily summary of what happened in your home and control it via natural language.', icon: '🤖' },
          { title: 'Support Open Source', desc: 'Directly fund the development of Gladys Assistant and keep it independent.', icon: '❤️' }
        ].map((feat, i) => (
          <div key={i} className="col-md-6">
            <div className="card glass-card border-0 p-4 h-100 shadow-sm hover-lift">
              <div className="d-flex gap-3">
                <span style={{ fontSize: '1.5rem' }}>{feat.icon}</span>
                <div>
                  <h5 className="mb-2" style={{ fontWeight: 600 }}>{feat.title}</h5>
                  <p className="small text-muted mb-0">{feat.desc}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-center gap-3">
        <a 
          href={`https://gladysassistant.com/${userLanguage || 'en'}/plus`} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="btn btn-primary rounded-pill px-5 py-3 shadow-primary"
        >
          Learn More
        </a>
        <button className="btn btn-outline-primary rounded-pill px-5 py-3" onClick={onShowLogin}>
          Already a Subscriber?
        </button>
      </div>
    </div>
  );
}
