import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator, Calendar, Save, FolderOpen, Target } from 'lucide-react';

export default function App() {
  const WORK_HOURS = ['7am', '8am', '9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm', '4pm', '5pm'];
  
  const [machines, setMachines] = useState([]);
  const [newMachineName, setNewMachineName] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [savedDates, setSavedDates] = useState([]);
  const [showDateList, setShowDateList] = useState(false);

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

  const addStaff = (machineId) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        const newStaff = {
          id: Date.now(),
          name: '',
          scores: Array(11).fill(''),
          total: 0,
          showTotal: false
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

  const updateScore = (machineId, staffId, hourIndex, value) => {
    setMachines(machines.map(machine => {
      if (machine.id === machineId) {
        return {
          ...machine,
          staff: machine.staff.map(s => {
            if (s.id === staffId) {
              const newScores = [...s.scores];
              newScores[hourIndex] = value;
              return { ...s, scores: newScores, showTotal: false };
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
        
        // Check if target is reached and play sound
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
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Main triumphant melody - LOUDER
      const melodyNotes = [
        { freq: 523.25, time: 0 },     // C5
        { freq: 659.25, time: 0.1 },   // E5
        { freq: 783.99, time: 0.2 },   // G5
        { freq: 1046.5, time: 0.3 },   // C6
        { freq: 1318.5, time: 0.45 },  // E6
        { freq: 1046.5, time: 0.6 },   // C6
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
      
      // Add harmony notes - LOUDER
      const harmonyNotes = [
        { freq: 261.63, time: 0 },     // C4
        { freq: 329.63, time: 0.1 },   // E4
        { freq: 392.00, time: 0.2 },   // G4
        { freq: 523.25, time: 0.3 },   // C5
        { freq: 659.25, time: 0.45 },  // E5
        { freq: 523.25, time: 0.6 },   // C5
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
      
      // Add drum hits for excitement - MUCH LOUDER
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
      
      // Add high frequency sparkle for extra energy - LOUDER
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
    
    alert(`✓ Data saved successfully for ${new Date(currentDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}!`);
  };

  const loadDate = (date) => {
    setCurrentDate(date);
    setShowDateList(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-2xl p-8 mb-6 text-white">
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
              <Target className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Factory Performance Tracker</h1>
              <p className="text-blue-100 text-lg mt-1">Monitor hourly productivity and achieve your targets</p>
            </div>
          </div>
        </div>

        {/* Date Controls */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border border-indigo-100">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-50 px-5 py-3 rounded-xl border border-indigo-200">
              <Calendar className="text-indigo-600" size={24} />
              <div className="flex items-center gap-2">
                <label className="font-semibold text-slate-700 text-lg">Date:</label>
                <input
                  type="date"
                  value={currentDate}
                  onChange={(e) => setCurrentDate(e.target.value)}
                  className="px-4 py-2 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-lg"
                />
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={saveData}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
              >
                <Save size={20} />
                Save Day
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowDateList(!showDateList)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
                >
                  <FolderOpen size={20} />
                  Saved Days ({savedDates.length})
                </button>
                
                {showDateList && savedDates.length > 0 && (
                  <div className="absolute top-full mt-2 right-0 bg-white border-2 border-purple-200 rounded-xl shadow-2xl z-10 min-w-[280px] max-h-[400px] overflow-y-auto">
                    <div className="p-2 bg-gradient-to-r from-purple-50 to-pink-50 border-b-2 border-purple-200 sticky top-0">
                      <p className="font-semibold text-purple-900 text-sm px-2">Select a date to load:</p>
                    </div>
                    {savedDates.map((date) => (
                      <button
                        key={date}
                        onClick={() => loadDate(date)}
                        className={`w-full text-left px-4 py-3 hover:bg-purple-50 transition-colors border-b border-purple-100 ${
                          date === currentDate ? 'bg-purple-100 font-bold text-purple-900' : 'text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-purple-600" />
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
          </div>
        </div>

        {/* Add Machine */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border border-indigo-100">
          <div className="flex gap-3">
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
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold text-lg"
            >
              <Plus size={22} />
              Add Machine
            </button>
          </div>
        </div>

        {/* Machines */}
        {machines.map((machine, machineIndex) => (
          <div key={machine.id} className="bg-white rounded-2xl shadow-xl p-6 mb-6 border-2 border-indigo-100 hover:border-indigo-300 transition-colors">
            {/* Machine Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b-2 border-indigo-100">
              <div className="flex flex-wrap items-center gap-4">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-xl font-bold text-lg">
                  #{machineIndex + 1}
                </div>
                <h2 className="text-3xl font-bold text-slate-800">{machine.name}</h2>
                <div className="flex items-center gap-2 bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-2 rounded-xl border-2 border-orange-200">
                  <Target className="text-orange-600" size={20} />
                  <label className="text-sm font-semibold text-orange-900">Target:</label>
                  <input
                    type="number"
                    value={machine.target}
                    onChange={(e) => updateMachineTarget(machine.id, e.target.value)}
                    placeholder="0"
                    className="px-3 py-1 border-2 border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 w-24 text-center font-bold text-lg"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => addStaff(machine.id)}
                  className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 font-semibold"
                >
                  <Plus size={18} />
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

            {machine.staff.length > 0 ? (
              <div className="space-y-6">
                {/* Table */}
                <div className="overflow-x-auto rounded-xl border-2 border-indigo-100">
                  <table className="w-full border-collapse table-fixed">
                    <thead>
                      <tr className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                        <th className="px-3 py-4 text-left text-sm font-bold w-24 border-r-2 border-indigo-500">
                          Time
                        </th>
                        {machine.staff.map((staff) => (
                          <th key={staff.id} className="px-2 py-4 text-center border-r-2 border-indigo-500 last:border-r-0">
                            <div className="flex flex-col items-center gap-2">
                              <input
                                type="text"
                                value={staff.name}
                                onChange={(e) => updateStaffName(machine.id, staff.id, e.target.value)}
                                placeholder="Staff Name"
                                className="px-2 py-2 border-2 border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-white bg-white/90 text-slate-800 font-semibold text-center w-full text-sm backdrop-blur-sm"
                              />
                              <button
                                onClick={() => removeStaff(machine.id, staff.id)}
                                className="p-1 text-white hover:bg-white/20 rounded-lg transition-colors"
                                title="Remove Staff"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {WORK_HOURS.map((hour, hourIdx) => (
                        <tr key={hourIdx} className="hover:bg-indigo-50 transition-colors">
                          <td className="px-3 py-3 font-bold text-slate-700 border-2 border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50 text-sm">
                            {hour}
                          </td>
                          {machine.staff.map((staff) => (
                            <td key={staff.id} className="border-2 border-indigo-100 p-1">
                              <input
                                type="number"
                                value={staff.scores[hourIdx]}
                                onChange={(e) => updateScore(machine.id, staff.id, hourIdx, e.target.value)}
                                className="w-full px-2 py-3 text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg text-base font-semibold border-2 border-transparent hover:border-indigo-200 transition-colors"
                                placeholder="0"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr className="bg-gradient-to-r from-blue-100 to-indigo-100 border-t-4 border-indigo-300">
                        <td className="px-3 py-4 font-bold text-slate-800 border-2 border-indigo-200 text-base">
                          TOTAL
                        </td>
                        {machine.staff.map((staff) => (
                          <td key={staff.id} className="border-2 border-indigo-200 p-2">
                            {staff.showTotal ? (
                              <div className="text-center font-bold text-xl text-indigo-800 py-2 bg-white rounded-lg">
                                {staff.total}
                              </div>
                            ) : (
                              <button
                                onClick={() => calculateTotal(machine.id, staff.id)}
                                className="w-full flex items-center justify-center gap-1 px-3 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 text-sm font-semibold"
                              >
                                <Calculator size={14} />
                                Calculate
                              </button>
                            )}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Machine Total Section */}
                <div className="p-6 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 rounded-2xl border-3 border-purple-200 shadow-lg">
                  {machine.showMachineTotal ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-6 justify-center">
                        <div className="text-center bg-white px-8 py-4 rounded-xl shadow-md border-2 border-purple-200">
                          <div className="text-sm text-slate-600 font-semibold mb-1">Machine Total</div>
                          <div className="text-5xl font-bold text-purple-700">{machine.machineTotal}</div>
                        </div>
                        {machine.target && (
                          <>
                            <div className="text-4xl font-bold text-slate-400">→</div>
                            <div className="text-center bg-white px-8 py-4 rounded-xl shadow-md border-2 border-orange-200">
                              <div className="text-sm text-slate-600 font-semibold mb-1">Target</div>
                              <div className="text-5xl font-bold text-orange-600">{machine.target}</div>
                            </div>
                          </>
                        )}
                      </div>
                      {machine.target && (
                        <div className="mt-4">
                          {parseFloat(machine.machineTotal) >= parseFloat(machine.target) ? (
                            <div className="text-center p-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl shadow-xl border-4 border-green-300">
                              <div className="text-4xl font-bold text-white mb-2">🎉 TARGET REACHED! 🎉</div>
                              <div className="text-xl text-green-50 font-semibold">
                                +{parseFloat(machine.machineTotal) - parseFloat(machine.target)} above target
                              </div>
                            </div>
                          ) : (
                            <div className="text-center p-6 bg-gradient-to-r from-red-400 to-pink-500 rounded-2xl shadow-xl border-4 border-red-300">
                              <div className="text-4xl font-bold text-white mb-2">⚠️ Below Target</div>
                              <div className="text-xl text-red-50 font-semibold">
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
              <div className="text-center py-12 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl border-2 border-dashed border-slate-300">
                <p className="text-slate-500 text-xl font-semibold">No staff added yet</p>
                <p className="text-slate-400 mt-2">Click "Add Staff" button to get started</p>
              </div>
            )}
          </div>
        ))}

        {machines.length === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-16 text-center border-2 border-dashed border-indigo-300">
            <div className="text-6xl mb-4">🏭</div>
            <p className="text-slate-500 text-2xl font-semibold mb-2">No machines added yet</p>
            <p className="text-slate-400 text-lg">Add a machine above to start tracking performance!</p>
          </div>
        )}
      </div>
    </div>
  );
}