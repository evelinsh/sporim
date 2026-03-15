'use client';

import { useState } from 'react';
import { Pacifico, Nunito } from 'next/font/google';

const pacifico = Pacifico({ subsets: ['latin'], weight: '400' });
const nunito = Nunito({ subsets: ['latin'], weight: '400' });

export default function Home() {
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [challenge, setChallenge] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const conditions = [
    { id: 'home', label: 'дома' },
    { id: 'street', label: 'на улице' },
    { id: 'fast', label: 'быстро' },
    { id: 'slow', label: 'неспешно' },
    { id: 'free', label: 'бесплатно' }
  ];

  const handleConditionToggle = (conditionId) => {
    setSelectedConditions(prev => 
      prev.includes(conditionId) 
        ? prev.filter(id => id !== conditionId)
        : [...prev, conditionId]
    );
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ text: challenge });
    } else {
      await navigator.clipboard.writeText(challenge);
      alert('Скопировано!');
    }
  };

  const generateChallenge = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/challenge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conditions: selectedConditions
        }),
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
      } else {
        setChallenge(data.challenge);
      }
    } catch (error) {
      alert('Ошибка при генерации челленджа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF0F0] px-4 md:px-8" style={{position:'relative', overflow:'hidden'}}>
      <div style={{position:'absolute', top:'-120px', left:'-120px', width:'320px', height:'320px', borderRadius:'50%', background:'#F5C5C5', opacity:0.5, zIndex:0}}/>
      <div style={{position:'absolute', top:'-60px', left:'-60px', width:'200px', height:'200px', borderRadius:'50%', background:'#EEB8B8', opacity:0.4, zIndex:0}}/>
      <div style={{position:'absolute', bottom:'-120px', right:'-120px', width:'320px', height:'320px', borderRadius:'50%', background:'#C5DEC5', opacity:0.5, zIndex:0}}/>
      <div style={{position:'absolute', bottom:'-60px', right:'-60px', width:'200px', height:'200px', borderRadius:'50%', background:'#B8D4B8', opacity:0.4, zIndex:0}}/>
      <div style={{position:'absolute', top:'45%', left:'-40px', width:'120px', height:'120px', borderRadius:'50%', background:'#C5DEC5', opacity:0.35, zIndex:0}}/>
      <div style={{position:'absolute', top:'45%', right:'-40px', width:'120px', height:'120px', borderRadius:'50%', background:'#F5C5C5', opacity:0.35, zIndex:0}}/>
      <div className="max-w-md mx-auto w-full px-4" style={{position:'relative', zIndex:1, minHeight:'100vh', display:'flex', flexDirection:'column', justifyContent:'center'}}>
        <h1 className={`text-[52px] md:text-[72px] font-bold text-center mb-6 text-[#8B4A4A] ${pacifico.className}`}>
          Спорим?
        </h1>
        
        {/* Кнопка настроить фильтры */}
        <div className="text-center mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`text-[#C4908A] text-[16px] font-medium hover:text-[#B0807A] transition-colors ${nunito.className}`}
          >
            {showFilters ? 'ладно, не буду' : 'я капризка'}
          </button>
        </div>

        {/* Фильтры с анимацией */}
        <div 
          className={`overflow-hidden transition-all duration-200 ease-in-out ${
            showFilters ? 'max-h-20 mb-6' : 'max-h-0'
          }`}
        >
          <div className="flex flex-wrap gap-2 justify-center px-4">
            {conditions.map(condition => (
              <button
                key={condition.id}
                onClick={() => handleConditionToggle(condition.id)}
                className={`px-[18px] py-[8px] rounded-[20px] border-2 transition-all ${
                  selectedConditions.includes(condition.id)
                    ? 'bg-[#E8A0A0] text-white border-[#E8A0A0]'
                    : 'bg-white text-[#8B4A4A] border-[#F5C5C5] hover:border-[#C5DEC5]'
                } ${nunito.className}`}
              >
                {condition.label}
              </button>
            ))}
          </div>
        </div>

        {/* Кнопка генерации */}
        <div className="flex justify-center">
          <button
            onClick={generateChallenge}
            disabled={loading}
            className={`w-[200px] md:w-[220px] h-[56px] bg-[#E8A0A0] text-white text-[18px] font-bold rounded-[20px] shadow-[0_4px_16px_rgba(180,120,120,0.10)] hover:bg-[#D69090] transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-3 ${nunito.className}`}
          >
            {loading ? 'Генерирую...' : 'Спорим!'}
          </button>
        </div>

        {/* Карточка с результатом */}
        {challenge && (
          <div className="bg-white rounded-[20px] p-[24px] shadow-[0_4px_16px_rgba(180,120,120,0.10)] text-center">
            <p className={`text-[18px] text-[#8B4A4A] mb-3 ${nunito.className}`}>{challenge}</p>
            <button
              onClick={handleShare}
              className={`text-[#C4908A] text-[14px] bg-transparent border-0 cursor-pointer hover:text-[#A0807A] transition-colors ${nunito.className}`}
            >
              Поделиться
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
