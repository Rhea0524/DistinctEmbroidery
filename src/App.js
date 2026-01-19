import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Calculator, Calendar, Save, FolderOpen, Target, TrendingUp } from 'lucide-react';

export default function App() {
  const WORK_HOURS = ['7am', '8am', '9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm', '4pm', '5pm'];
  
  const [machines, setMachines] = useState([]);
  const [newMachineName, setNewMachineName] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [savedDates, setSavedDates] = useState([]);
  const [showDateList, setShowDateList] = useState(false);
  const [confetti, setConfetti] = useState([]);
  const [celebration, setCelebration] = useState(null);
  const audioContextRef = useRef(null);

  useEffect(() => {
    const savedDatesData = localStorage.getItem('factoryScoreDates');
    if (savedDatesData) {
      setSavedDates(JSON.parse(savedDatesData));
    }

    const savedData = localStorage.getItem(`factoryScoreData_${currentDate}`);
    if (savedData) {
      setMachines(JSON.parse(savedData));
    } else {
      setMachines([]);
    }
  }, [currentDate]);

  const addMachine = () => {
    if (newMachineName.trim()) {
      const newMachine = {
        id: Date.now(),
        name: newMachineName,
        target: '',
        hourlyTargets: Array(11).fill(''),
        machineTotal: 0,
        showMachineTotal: false,
        staff: []
      };
      setMachines([...machines, newMachine]);
      setNewMachineName('');
    }
  };

  const removeMachine = (machineId) => {
    if (window.confirm('Are you sure you want to remove this machine?')) {
      setMachines(machines.filter(m => m.id !== machineId));
    }
  };

  const updateMachineTarget = (machineId, target) => {
    setMachines(machines.map(machine =>
      machine.id === machineId ? { ...machine, target } : machine
    ));
  };

  const updateHourlyTarget = (machineId, hourIndex, value) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        const newHourlyTargets = [...machine.hourlyTargets];
        newHourlyTargets[hourIndex] = value;
        return { ...machine, hourlyTargets: newHourlyTargets };
      }
      return machine;
    }));
  };

  const addStaff = (machineId) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        const newStaff = {
          id: Date.now(),
          name: '',
          scores: Array(11).fill(''),
          total: 0,
          showTotal: false,
          targetsMet: Array(11).fill(false)
        };
        return { ...machine, staff: [...machine.staff, newStaff] };
      }
      return machine;
    }));
  };

  const removeStaff = (machineId, staffId) => {
    if (window.confirm('Are you sure you want to remove this staff member?')) {
      setMachines(machines.map(machine => {
        if (machine.id === machineId) {
          return { ...machine, staff: machine.staff.filter(s => s.id !== staffId) };
        }
        return machine;
      }));
    }
  };

  const updateStaffName = (machineId, staffId, name) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        return {
          ...machine,
          staff: machine.staff.map(s =>
            s.id === staffId ? { ...s, name } : s
          )
        };
      }
      return machine;
    }));
  };

  const playTargetMetSound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const audioContext = audioContextRef.current;

      // EXTENDED Epic fanfare melody - MUCH LOUDER AND LONGER
      const melodyNotes = [
        // First phrase
        { freq: 659.25, time: 0, duration: 0.2 },
        { freq: 783.99, time: 0.12, duration: 0.2 },
        { freq: 1046.5, time: 0.24, duration: 0.2 },
        { freq: 1318.5, time: 0.36, duration: 0.25 },
        { freq: 1568.0, time: 0.48, duration: 0.3 },
        // Second phrase - climax
        { freq: 1318.5, time: 0.72, duration: 0.15 },
        { freq: 1568.0, time: 0.84, duration: 0.15 },
        { freq: 2093.0, time: 0.96, duration: 0.4 },
        // Third phrase - victory
        { freq: 1568.0, time: 1.32, duration: 0.15 },
        { freq: 1318.5, time: 1.44, duration: 0.15 },
        { freq: 1046.5, time: 1.56, duration: 0.2 },
        { freq: 1318.5, time: 1.72, duration: 0.5 },
      ];

      melodyNotes.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = note.freq;
        oscillator.type = 'triangle';
        
        const startTime = audioContext.currentTime + note.time;
        const duration = note.duration;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(1.5, startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      });

      // Harmony - extended
      const harmonyNotes = [
        { freq: 329.63, time: 0, duration: 0.2 },
        { freq: 392.00, time: 0.12, duration: 0.2 },
        { freq: 523.25, time: 0.24, duration: 0.2 },
        { freq: 659.25, time: 0.36, duration: 0.25 },
        { freq: 783.99, time: 0.48, duration: 0.3 },
        { freq: 659.25, time: 0.72, duration: 0.15 },
        { freq: 783.99, time: 0.84, duration: 0.15 },
        { freq: 1046.5, time: 0.96, duration: 0.4 },
        { freq: 783.99, time: 1.32, duration: 0.15 },
        { freq: 659.25, time: 1.44, duration: 0.15 },
        { freq: 523.25, time: 1.56, duration: 0.2 },
        { freq: 659.25, time: 1.72, duration: 0.5 },
      ];

      harmonyNotes.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = note.freq;
        oscillator.type = 'sine';
        
        const startTime = audioContext.currentTime + note.time;
        const duration = note.duration;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(1.2, startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      });

      // MASSIVE Bass drum hits - extended pattern
      const drumTimes = [0, 0.12, 0.24, 0.36, 0.48, 0.72, 0.84, 0.96, 1.2, 1.32, 1.44, 1.56, 1.72];
      drumTimes.forEach(time => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 50;
        oscillator.type = 'sine';
        
        const startTime = audioContext.currentTime + time;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(2.0, startTime + 0.001);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.15);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.15);
      });

      // Extended high sparkles throughout
      const sparkleTimes = Array.from({ length: 60 }, (_, i) => i * 0.04);
      sparkleTimes.forEach(time => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 2500 + Math.random() * 2000;
        oscillator.type = 'sine';
        
        const startTime = audioContext.currentTime + time;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.9, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.06);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.06);
      });

      // Add cymbal crashes for extra impact
      const cymbalTimes = [0.48, 0.96, 1.72];
      cymbalTimes.forEach(time => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 3000 + Math.random() * 2000;
        oscillator.type = 'square';
        
        const startTime = audioContext.currentTime + time;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(1.0, startTime + 0.005);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.4);
      });
    } catch (error) {
      console.log('Audio not supported:', error);
    }
  };

  const createConfetti = (staffName, elementRef) => {
    // Show full-screen celebration
    setCelebration({
      staffName: staffName || 'Staff Member',
      timestamp: Date.now()
    });

    // Hide celebration after 3 seconds
    setTimeout(() => {
      setCelebration(null);
    }, 3000);

    if (!elementRef) return;

    const rect = elementRef.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Create confetti from multiple positions for fuller effect
    const positions = [
      { x: window.innerWidth * 0.25, y: 0 },
      { x: window.innerWidth * 0.5, y: 0 },
      { x: window.innerWidth * 0.75, y: 0 },
      { x: centerX, y: centerY }
    ];

    const newConfetti = [];
    positions.forEach((pos, posIdx) => {
      const confettiPerPosition = posIdx === 3 ? 50 : 100;
      for (let i = 0; i < confettiPerPosition; i++) {
        newConfetti.push({
          id: Date.now() + posIdx * 1000 + i,
          x: pos.x,
          y: pos.y,
          color: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#FF1493', '#00FF00'][Math.floor(Math.random() * 10)],
          angle: Math.random() * Math.PI * 2,
          velocity: 4 + Math.random() * 8,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 30,
          size: 8 + Math.random() * 8
        });
      }
    });

    setConfetti(prev => [...prev, ...newConfetti]);

    setTimeout(() => {
      setConfetti(prev => prev.filter(c => !newConfetti.find(nc => nc.id === c.id)));
    }, 4000);
  };

  const updateScore = (machineId, staffId, hourIndex, value, inputRef) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        const staff = machine.staff.find(s => s.id === staffId);
        if (!staff) return machine;

        const wasTargetMet = staff.targetsMet[hourIndex];
        const hourlyTarget = parseFloat(machine.hourlyTargets[hourIndex]) || 0;
        const newValue = parseFloat(value) || 0;
        const isTargetMet = hourlyTarget > 0 && newValue >= hourlyTarget;

        // If target just became met (wasn't before, but is now)
        if (!wasTargetMet && isTargetMet && hourlyTarget > 0) {
          playTargetMetSound();
          createConfetti(staff.name || 'Staff', inputRef);
        }

        return {
          ...machine,
          staff: machine.staff.map(s => {
            if (s.id === staffId) {
              const newScores = [...s.scores];
              newScores[hourIndex] = value;
              
              const newTargetsMet = [...s.targetsMet];
              newTargetsMet[hourIndex] = isTargetMet;

              return {
                ...s,
                scores: newScores,
                targetsMet: newTargetsMet,
                showTotal: false
              };
            }
            return s;
          })
        };
      }
      return machine;
    }));
  };

  const calculateTotal = (machineId, staffId) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        return {
          ...machine,
          staff: machine.staff.map(s => {
            if (s.id === staffId) {
              const total = s.scores.reduce((sum, score) => {
                const num = parseFloat(score) || 0;
                return sum + num;
              }, 0);
              return { ...s, total, showTotal: true };
            }
            return s;
          })
        };
      }
      return machine;
    }));
  };

  const calculateMachineTotal = (machineId) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        let machineTotal = 0;
        machine.staff.forEach(staff => {
          const staffTotal = staff.scores.reduce((sum, score) => {
            const num = parseFloat(score) || 0;
            return sum + num;
          }, 0);
          machineTotal += staffTotal;
        });

        if (machine.target && machineTotal >= parseFloat(machine.target)) {
          playSuccessSound();
        }

        return {
          ...machine,
          machineTotal,
          showMachineTotal: true,
          staff: machine.staff.map(s => {
            const total = s.scores.reduce((sum, score) => {
              const num = parseFloat(score) || 0;
              return sum + num;
            }, 0);
            return { ...s, total, showTotal: true };
          })
        };
      }
      return machine;
    }));
  };

  const playSuccessSound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const audioContext = audioContextRef.current;

      const melodyNotes = [
        { freq: 523.25, time: 0 },
        { freq: 659.25, time: 0.1 },
        { freq: 783.99, time: 0.2 },
        { freq: 1046.5, time: 0.3 },
        { freq: 1318.5, time: 0.45 },
        { freq: 1046.5, time: 0.6 },
      ];

      melodyNotes.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = note.freq;
        oscillator.type = 'triangle';
        const startTime = audioContext.currentTime + note.time;
        const duration = 0.15;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.8, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      });

      const harmonyNotes = [
        { freq: 261.63, time: 0 },
        { freq: 329.63, time: 0.1 },
        { freq: 392.00, time: 0.2 },
        { freq: 523.25, time: 0.3 },
        { freq: 659.25, time: 0.45 },
        { freq: 523.25, time: 0.6 },
      ];

      harmonyNotes.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = note.freq;
        oscillator.type = 'sine';
        const startTime = audioContext.currentTime + note.time;
        const duration = 0.15;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.6, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      });

      const drumTimes = [0, 0.15, 0.3, 0.45, 0.6];
      drumTimes.forEach(time => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = 80;
        oscillator.type = 'sine';
        const startTime = audioContext.currentTime + time;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(1.2, startTime + 0.001);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.1);
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.1);
      });

      const sparkleTimes = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
      sparkleTimes.forEach(time => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = 2000 + Math.random() * 1000;
        oscillator.type = 'sine';
        const startTime = audioContext.currentTime + time;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.5, startTime + 0.005);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.05);
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.05);
      });
    } catch (error) {
      console.log('Audio not supported:', error);
    }
  };

  const saveData = () => {
    localStorage.setItem(`factoryScoreData_${currentDate}`, JSON.stringify(machines));
    if (!savedDates.includes(currentDate)) {
      const updatedDates = [...savedDates, currentDate].sort().reverse();
      setSavedDates(updatedDates);
      localStorage.setItem('factoryScoreDates', JSON.stringify(updatedDates));
    }
    alert(`✓ Data saved successfully for ${new Date(currentDate + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })}!`);
  };

  const loadDate = (date) => {
    setCurrentDate(date);
    setShowDateList(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 p-4 md:p-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Confetti Container */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {confetti.map((piece) => (
          <ConfettiPiece key={piece.id} piece={piece} />
        ))}
      </div>

      {/* Full-Screen Celebration Overlay */}
      {celebration && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative animate-scaleIn">
            {/* Main celebration card */}
            <div className="bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-600 rounded-3xl p-12 shadow-2xl border-8 border-white transform animate-pulse-slow">
              <div className="text-center space-y-8">
                {/* Emoji celebration */}
                <div className="text-9xl animate-bounce">
                  🎉🏆🎉
                </div>
                
                {/* Main message */}
                <div className="space-y-4">
                  <h2 className="text-6xl font-black text-white drop-shadow-2xl uppercase tracking-wider">
                    TARGET ACHIEVED!
                  </h2>
                  
                  {/* Staff name */}
                  <div className="bg-white/95 rounded-2xl px-12 py-8 shadow-xl">
                    <p className="text-5xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">
                      {celebration.staffName}
                    </p>
                  </div>
                  
                  <p className="text-4xl font-bold text-white drop-shadow-lg">
                    Hit Their Hourly Target! 🎯
                  </p>
                </div>

                {/* Decorative stars */}
                <div className="flex justify-center gap-6 text-6xl animate-bounce">
                  ⭐ ✨ 💫 ⭐ ✨
                </div>
              </div>
            </div>

            {/* Animated rings around the card */}
            <div className="absolute inset-0 -z-10">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-pink-600 rounded-3xl animate-ping opacity-75"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-600 rounded-3xl animate-ping opacity-50" style={{ animationDelay: '0.5s' }}></div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1800px] mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8 backdrop-blur-xl bg-white/10 rounded-3xl p-8 border border-white/20 shadow-2xl">
          <h1 className="text-5xl md:text-7xl font-black mb-3 bg-gradient-to-r from-yellow-200 via-pink-200 to-purple-200 bg-clip-text text-transparent drop-shadow-2xl tracking-tight">
            🏭 Factory Performance Tracker
          </h1>
          <p className="text-xl text-indigo-200 font-medium tracking-wide">
            Monitor hourly productivity and achieve your targets with instant celebrations! 🎉
          </p>
        </div>

        {/* Date Controls */}
        <div className="mb-8 backdrop-blur-xl bg-white/10 rounded-2xl p-6 border border-white/20 shadow-xl">
          <div className="flex flex-wrap gap-4 items-center justify-center">
            <div className="flex items-center gap-3">
              <Calendar className="text-yellow-300" size={24} />
              <label className="text-white font-bold text-lg">Date:</label>
              <input
                type="date"
                value={currentDate}
                onChange={(e) => setCurrentDate(e.target.value)}
                className="px-4 py-2 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-lg"
              />
            </div>

            <button
              onClick={saveData}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
            >
              <Save size={20} />
              Save Day
            </button>

            <button
              onClick={() => setShowDateList(!showDateList)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
            >
              <FolderOpen size={20} />
              Saved Days ({savedDates.length})
            </button>

            {showDateList && savedDates.length > 0 && (
              <div className="absolute mt-64 bg-white rounded-2xl shadow-2xl border-2 border-purple-200 max-h-96 overflow-y-auto z-50 w-80">
                <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 font-bold rounded-t-xl">
                  Select a date to load:
                </div>
                {savedDates.map((date) => (
                  <button
                    key={date}
                    onClick={() => loadDate(date)}
                    className={`w-full text-left px-4 py-3 hover:bg-purple-50 transition-colors border-b border-purple-100 ${
                      date === currentDate ? 'bg-purple-100 font-bold text-purple-900' : 'text-slate-700'
                    }`}
                  >
                    <div className="font-semibold">
                      {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add Machine */}
        <div className="mb-8 backdrop-blur-xl bg-white/10 rounded-2xl p-6 border border-white/20 shadow-xl">
          <div className="flex gap-4">
            <input
              type="text"
              value={newMachineName}
              onChange={(e) => setNewMachineName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addMachine()}
              placeholder="Enter machine name (e.g., CNC Machine 1)"
              className="flex-1 px-5 py-3 border-2 border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
            />
            <button
              onClick={addMachine}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-bold text-lg"
            >
              <Plus size={24} />
              Add Machine
            </button>
          </div>
        </div>

        {/* Machines */}
        {machines.map((machine, machineIndex) => (
          <div
            key={machine.id}
            className="mb-8 backdrop-blur-xl bg-white/10 rounded-3xl p-6 border-2 border-white/20 shadow-2xl hover:border-white/40 transition-all"
          >
            {/* Machine Header */}
            <div className="mb-6 pb-4 border-b-2 border-white/30">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-black text-xl rounded-xl shadow-lg">
                    #{machineIndex + 1}
                  </span>
                  <h2 className="text-3xl font-black text-white drop-shadow-lg">
                    {machine.name}
                  </h2>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm">
                    <Target className="text-orange-300" size={24} />
                    <label className="text-white font-bold">Daily Target:</label>
                    <input
                      type="number"
                      value={machine.target}
                      onChange={(e) => updateMachineTarget(machine.id, e.target.value)}
                      placeholder="0"
                      className="px-3 py-1 border-2 border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 w-24 text-center font-bold text-lg"
                    />
                  </div>

                  <button
                    onClick={() => addStaff(machine.id)}
                    className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 font-semibold"
                  >
                    <Plus size={20} />
                    Add Staff
                  </button>

                  <button
                    onClick={() => removeMachine(machine.id)}
                    className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-all border-2 border-transparent hover:border-red-200"
                    title="Remove Machine"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>

            {machine.staff.length > 0 ? (
              <div className="space-y-4">
                {/* Table */}
                <div className="overflow-x-auto rounded-2xl shadow-xl">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gradient-to-r from-indigo-600 to-purple-600">
                        <th className="px-4 py-4 text-left text-white font-black text-lg border-r-2 border-white/20 sticky left-0 bg-gradient-to-r from-indigo-600 to-purple-600 z-10">
                          Staff
                        </th>
                        {WORK_HOURS.map((hour) => (
                          <th key={hour} className="px-3 py-4 text-center text-white font-bold text-base border-r-2 border-white/20 min-w-[100px]">
                            {hour}
                          </th>
                        ))}
                        <th className="px-4 py-4 text-center text-white font-black text-lg min-w-[140px]">
                          TOTAL
                        </th>
                      </tr>
                      <tr className="bg-gradient-to-r from-orange-500 to-pink-500">
                        <th className="px-4 py-3 text-left text-white font-bold text-sm border-r-2 border-white/20 sticky left-0 bg-gradient-to-r from-orange-500 to-pink-500 z-10">
                          <div className="flex items-center gap-2">
                            <TrendingUp size={16} />
                            Hourly Target
                          </div>
                        </th>
                        {WORK_HOURS.map((hour, idx) => (
                          <th key={hour} className="px-2 py-2 border-r-2 border-white/20">
                            <input
                              type="number"
                              value={machine.hourlyTargets[idx]}
                              onChange={(e) => updateHourlyTarget(machine.id, idx, e.target.value)}
                              placeholder="Target"
                              className="w-full px-2 py-2 text-center focus:outline-none focus:ring-2 focus:ring-yellow-400 rounded-lg text-sm font-bold bg-white/90"
                            />
                          </th>
                        ))}
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {machine.staff.map((staff) => (
                        <tr key={staff.id} className="bg-white/95 hover:bg-white transition-colors border-b-2 border-indigo-100">
                          <td className="px-4 py-3 border-r-2 border-indigo-100 sticky left-0 bg-white/95 z-10">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={staff.name}
                                onChange={(e) => updateStaffName(machine.id, staff.id, e.target.value)}
                                placeholder="Staff Name"
                                className="px-3 py-2 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-sm min-w-[140px]"
                                title={staff.name}
                              />
                              <button
                                onClick={() => removeStaff(machine.id, staff.id)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                                title="Remove Staff"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                          {WORK_HOURS.map((hour, hourIdx) => {
                            const hourlyTarget = parseFloat(machine.hourlyTargets[hourIdx]) || 0;
                            const score = parseFloat(staff.scores[hourIdx]) || 0;
                            const isTargetMet = staff.targetsMet[hourIdx];
                            
                            return (
                              <td key={hour} className="px-2 py-2 border-r-2 border-indigo-100 relative">
                                <input
                                  ref={(ref) => {
                                    if (ref) {
                                      ref.dataset.machineId = machine.id;
                                      ref.dataset.staffId = staff.id;
                                      ref.dataset.hourIdx = hourIdx;
                                    }
                                  }}
                                  type="number"
                                  value={staff.scores[hourIdx]}
                                  onChange={(e) => {
                                    updateScore(machine.id, staff.id, hourIdx, e.target.value, e.target);
                                  }}
                                  className={`w-full px-2 py-3 text-center focus:outline-none focus:ring-2 rounded-lg text-base font-semibold border-2 transition-all ${
                                    isTargetMet
                                      ? 'bg-gradient-to-br from-green-100 to-emerald-100 border-green-400 text-green-800 ring-green-300'
                                      : hourlyTarget > 0 && score > 0 && score < hourlyTarget
                                      ? 'bg-yellow-50 border-yellow-300 text-yellow-800'
                                      : 'border-indigo-200 hover:border-indigo-300'
                                  }`}
                                  placeholder="0"
                                />
                                {isTargetMet && (
                                  <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg animate-bounce">
                                    ✓
                                  </div>
                                )}
                              </td>
                            );
                          })}
                          <td className="px-4 py-2">
                            {staff.showTotal ? (
                              <div className="text-center">
                                <div className="text-2xl font-black text-indigo-700 bg-gradient-to-r from-indigo-100 to-purple-100 px-4 py-3 rounded-xl shadow-md">
                                  {staff.total}
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => calculateTotal(machine.id, staff.id)}
                                className="w-full flex items-center justify-center gap-1 px-3 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 text-sm font-semibold"
                              >
                                <Calculator size={16} />
                                Calculate
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Machine Total Section */}
                <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6 border-2 border-purple-300 shadow-xl">
                  {machine.showMachineTotal ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center gap-8 flex-wrap">
                        <div className="text-center">
                          <div className="text-sm font-bold text-purple-600 mb-2">Machine Total</div>
                          <div className="text-5xl font-black text-purple-700 bg-white px-8 py-4 rounded-2xl shadow-lg">
                            {machine.machineTotal}
                          </div>
                        </div>

                        {machine.target && (
                          <>
                            <div className="text-4xl text-purple-600">→</div>
                            <div className="text-center">
                              <div className="text-sm font-bold text-orange-600 mb-2">Target</div>
                              <div className="text-5xl font-black text-orange-600 bg-white px-8 py-4 rounded-2xl shadow-lg">
                                {machine.target}
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {machine.target && (
                        <div className={`text-center p-6 rounded-2xl ${
                          parseFloat(machine.machineTotal) >= parseFloat(machine.target)
                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                            : 'bg-gradient-to-r from-red-500 to-pink-600 text-white'
                        }`}>
                          {parseFloat(machine.machineTotal) >= parseFloat(machine.target) ? (
                            <div>
                              <div className="text-3xl font-black mb-2">🎉 TARGET REACHED! 🎉</div>
                              <div className="text-xl font-bold">
                                +{parseFloat(machine.machineTotal) - parseFloat(machine.target)} above target
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="text-3xl font-black mb-2">⚠️ Below Target</div>
                              <div className="text-xl font-bold">
                                -{parseFloat(machine.target) - parseFloat(machine.machineTotal)} short of target
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => calculateMachineTotal(machine.id)}
                      className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white rounded-xl hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 text-xl font-bold"
                    >
                      <Calculator size={28} />
                      Calculate Machine Total & Check Target
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-white">
                <div className="text-6xl mb-4">📋</div>
                <div className="text-2xl font-bold mb-2">No staff added yet</div>
                <div className="text-lg opacity-80">Click "Add Staff" button to get started</div>
              </div>
            )}
          </div>
        ))}

        {machines.length === 0 && (
          <div className="text-center py-20 backdrop-blur-xl bg-white/10 rounded-3xl border-2 border-white/20 shadow-2xl">
            <div className="text-8xl mb-6">🏭</div>
            <div className="text-4xl font-black text-white mb-4">No machines added yet</div>
            <div className="text-xl text-indigo-200">Add a machine above to start tracking performance!</div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        @keyframes scaleIn {
          0% {
            transform: scale(0.5) rotate(-10deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.1) rotate(5deg);
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
        .animate-scaleIn {
          animation: scaleIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        @keyframes pulse-slow {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

function ConfettiPiece({ piece }) {
  const [position, setPosition] = React.useState({ x: piece.x, y: piece.y });
  const [rotation, setRotation] = React.useState(piece.rotation);
  const [opacity, setOpacity] = React.useState(1);

  React.useEffect(() => {
    const startTime = Date.now();
    const duration = 4000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;

      if (progress < 1) {
        const angle = piece.angle;
        const velocity = piece.velocity * (1 - progress * 0.3);
        const gravity = progress * 1000;

        setPosition({
          x: piece.x + Math.cos(angle) * velocity * elapsed / 16,
          y: piece.y + Math.sin(angle) * velocity * elapsed / 16 + gravity
        });

        setRotation(piece.rotation + piece.rotationSpeed * elapsed / 16);
        setOpacity(1 - progress * 0.8);

        requestAnimationFrame(animate);
      }
    };

    animate();
  }, [piece]);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${piece.size}px`,
        height: `${piece.size}px`,
        backgroundColor: piece.color,
        transform: `rotate(${rotation}deg)`,
        opacity: opacity,
        borderRadius: '2px',
        pointerEvents: 'none',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
      }}
    />
  );
}