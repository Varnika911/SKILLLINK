import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Wrench, ShieldCheck, Mail, Phone } from 'lucide-react';

const PublicLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#F9F8F6] dark:bg-[#141210] transition-colors">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="bg-[#1F1A17] text-[#D6CFC6] mt-16 border-t border-[#2F2823]">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#F47C20] flex items-center justify-center text-white">
                <Wrench size={16} />
              </div>
              <span className="text-xl font-extrabold text-white">SkillLink</span>
            </div>
            <p className="text-sm text-[#A9A097] leading-relaxed">
              Connecting homeowners and businesses with background-verified skilled service professionals.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-3 text-sm uppercase tracking-wider">Marketplace</h4>
            <ul className="space-y-2 text-sm text-[#B8AFA6]">
              <li><Link to="/services" className="hover:text-white transition-colors">Browse Services</Link></li>
              <li><Link to="/workers" className="hover:text-white transition-colors">Find Skilled Workers</Link></li>
              <li><Link to="/customer/register" className="hover:text-white transition-colors">Customer Sign Up</Link></li>
              <li><Link to="/worker/register" className="hover:text-white transition-colors">Join as a Worker</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-3 text-sm uppercase tracking-wider">Portals</h4>
            <ul className="space-y-2 text-sm text-[#B8AFA6]">
              <li><Link to="/customer/login" className="hover:text-white transition-colors">Customer Login</Link></li>
              <li><Link to="/worker/login" className="hover:text-white transition-colors">Worker Pro Login</Link></li>
              <li><Link to="/admin/login" className="hover:text-white transition-colors">Admin Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-3 text-sm uppercase tracking-wider">Trust & Support</h4>
            <ul className="space-y-2 text-sm text-[#B8AFA6]">
              <li className="flex items-center gap-2"><ShieldCheck size={15} className="text-[#F47C20]" /> Verified Professionals</li>
              <li className="flex items-center gap-2"><Mail size={15} className="text-[#F47C20]" /> support@skilllink.com</li>
              <li className="flex items-center gap-2"><Phone size={15} className="text-[#F47C20]" /> +91 1800-120-SKILL</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#2F2823] py-4 px-6 text-center text-xs text-[#8C847B]">
          © {new Date().getFullYear()} SkillLink Marketplace. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
