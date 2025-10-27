// Test component for button cooldown and timer fixes
import React, { useState, useEffect } from 'react';
import { FiPlay, FiPause, FiClock } from 'react-icons/fi';

const AttendanceButtonTest = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [lastActionTime, setLastActionTime] = useState(0);
  const [isWorking, setIsWorking] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [totalMinutes, setTotalMinutes] = useState(0);
  const [runningTime, setRunningTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  // Cooldown timer
  useEffect(() => {
    let cooldownTimer;
    
    if (cooldownRemaining > 0) {
      cooldownTimer = setInterval(() => {
        setCooldownRemaining(prev => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (cooldownTimer) clearInterval(cooldownTimer);
    };
  }, [cooldownRemaining]);

  // Working timer
  useEffect(() => {
    let timer;
    
    if (isWorking && startTime) {
      const updateTimer = () => {
        const now = new Date();
        const currentSessionSeconds = Math.floor((now - startTime) / 1000);
        const currentSessionMinutes = Math.floor(currentSessionSeconds / 60);
        
        // Add previous working time to current session time
        const totalWorkingMinutes = totalMinutes + currentSessionMinutes;
        
        // Convert total working time to hours, minutes, seconds for display
        const totalSeconds = Math.floor(totalWorkingMinutes * 60 + (currentSessionSeconds % 60));
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = Math.floor(totalSeconds % 60);
        
        setRunningTime({ hours, minutes, seconds });
      };
      
      updateTimer();
      timer = setInterval(updateTimer, 1000);
    } else {
      // When not working, show total working time as static display
      const hours = Math.floor(totalMinutes / 60);
      const minutes = Math.floor(totalMinutes % 60);
      
      setRunningTime({ hours, minutes, seconds: 0 });
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isWorking, startTime, totalMinutes]);

  const handlePunchAction = async () => {
    // Check cooldown (prevent rapid clicking)
    const now = Date.now();
    const timeSinceLastAction = now - lastActionTime;
    const COOLDOWN_PERIOD = 3000; // 3 seconds cooldown
    
    if (timeSinceLastAction < COOLDOWN_PERIOD) {
      const remainingCooldown = Math.ceil((COOLDOWN_PERIOD - timeSinceLastAction) / 1000);
      setCooldownRemaining(remainingCooldown);
      return;
    }
    
    setIsLoading(true);
    setLastActionTime(now);
    
    // Start cooldown immediately after action
    setCooldownRemaining(3);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (isWorking) {
        // Punch out
        const sessionMinutes = Math.floor((now - startTime) / (1000 * 60));
        setTotalMinutes(prev => prev + sessionMinutes);
        setIsWorking(false);
        setStartTime(null);
        // Punched out, session duration calculated
      } else {
        // Punch in
        setStartTime(new Date(now));
        setIsWorking(true);
        // Punched in successfully
      }
      
    } catch (error) {
      // Error occurred
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (time) => {
    return `${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}:${String(time.seconds).padStart(2, '0')}`;
  };

  const formatDuration = (minutes) => {
    const totalMinutes = Math.floor(minutes); // Ensure no decimals
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto">
      <h3 className="text-lg font-bold mb-4 flex items-center">
        <FiClock className="w-5 h-5 mr-2" />
        Button & Timer Test
      </h3>
      
      {/* Timer Display */}
      <div className="text-center mb-6">
        <div className={`text-3xl font-bold mb-2 ${isWorking ? 'text-green-600' : 'text-blue-600'}`}>
          {formatTime(runningTime)}
        </div>
        <div className="text-sm text-gray-600">
          {isWorking ? 'Total working time (live)' : 'Total working time today'}
        </div>
      </div>

      {/* Status Info */}
      <div className="mb-4 space-y-2">
        <div className="text-sm">
          <span className="text-gray-600">Status: </span>
          <span className={`font-medium ${isWorking ? 'text-green-600' : 'text-blue-600'}`}>
            {isWorking ? 'Currently Working' : 'On Break'}
          </span>
        </div>
        <div className="text-sm">
          <span className="text-gray-600">Total Minutes: </span>
          <span className="font-medium">{Math.floor(runningTime.hours * 60 + runningTime.minutes)}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-600">Cooldown: </span>
          <span className="font-medium">{cooldownRemaining > 0 ? `${cooldownRemaining}s` : 'Ready'}</span>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={handlePunchAction}
        disabled={isLoading || cooldownRemaining > 0}
        className={`w-full px-8 py-4 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-sm transform hover:scale-105 ${
          isWorking 
            ? 'bg-red-600 text-white hover:bg-red-700' 
            : 'bg-green-600 text-white hover:bg-green-700'
        }`}
      >
        {isLoading ? 'Processing...' : 
         cooldownRemaining > 0 ? `Wait ${cooldownRemaining}s` : (
          isWorking ? (
            <>
              <FiPause className="w-4 h-4 mr-2 inline" />
              Punch Out
            </>
          ) : (
            <>
              <FiPlay className="w-4 h-4 mr-2 inline" />
              Punch In
            </>
          )
        )}
      </button>

      {/* Test Info */}
      <div className="mt-4 p-3 bg-gray-100 rounded-lg">
        <div className="text-xs text-gray-600">
          <div>✅ Button freezes for 3 seconds after click</div>
          <div>✅ Timer shows whole seconds (no decimals)</div>
          <div>✅ Timer continues from previous total</div>
          <div>✅ Working time format: {formatDuration(totalMinutes + (isWorking ? Math.floor((Date.now() - (startTime || Date.now())) / (1000 * 60)) : 0))}</div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceButtonTest;