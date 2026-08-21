import React, { useState, useEffect } from 'react';
import { Map, CheckCircle, Stethoscope, Pin, AlertCircle, AlertTriangle, ShieldAlert, Navigation, Heart } from 'lucide-react';

export default function MapView({ 
  outbreakResult, 
  longitude, 
  latitude,
  setBaramatiManual,
  isBaramatiActive,
  userProfile,
  predictionResult,
  selectedSymptoms,
  expectedVisitTime,
  token
}) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [targetHospital, setTargetHospital] = useState(null);
  const [isBooking, setIsBooking] = useState(false);

  // Define hospital coordinates in Baramati
  const hospitalsList = [
    { id: 'hosp-1', name: 'Baramati Hospital & Research Centre', coords: [18.1560, 74.5810], spec: 'General Medicine, Cardiology & ICU Care', type: 'Private Tertiary Care' },
    { id: 'hosp-2', name: 'Silver Jubilee Sub-District Hospital', coords: [18.1480, 74.5720], spec: 'Public Health, Pediatrics, Maternity & Emergency Care', type: 'Government Facility' },
    { id: 'hosp-3', name: 'Giriraj Hospital Baramati', coords: [18.1610, 74.5780], spec: 'Orthopedics, Accident & Trauma Surgery', type: 'Specialty Center' },
    { id: 'hosp-4', name: 'Dr. Kurane Accident Hospital Baramati', coords: [18.1420, 74.5690], spec: 'Traumatology, Emergency Surgery & Fracture Center', type: 'Specialty Center' }
  ];

  const patientLat = parseFloat(latitude) || 18.1506;
  const patientLon = parseFloat(longitude) || 74.5768;

  // Haversine distance formula
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(2);
  };

  // Map instance initializer drawing 3 zones simultaneously
  useEffect(() => {
    if (typeof window !== 'undefined' && window.L) {
      const L = window.L;
      // Initialize map centered at patient coordinates
      const map = L.map('satellite-map-canvas', {
        zoomControl: true,
        attributionControl: false
      }).setView([patientLat, patientLon], 14);

      // Load Esri Satellite imagery tiles
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19
      }).addTo(map);

      // 1. Red Zone - High Risk containment circle centered at patient/center coords
      L.circle([patientLat, patientLon], {
        color: '#ef4444',
        fillColor: '#ef4444',
        fillOpacity: 0.18,
        radius: 800
      }).addTo(map);

      // 2. Green Zone - Low Risk surveillance circle shifted slightly northwest
      L.circle([patientLat + 0.007, patientLon - 0.009], {
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.15,
        radius: 900
      }).addTo(map);

      // 3. Yellow Zone - Moderate Risk containment circle shifted slightly southwest
      L.circle([patientLat - 0.008, patientLon - 0.008], {
        color: '#f59e0b',
        fillColor: '#f59e0b',
        fillOpacity: 0.15,
        radius: 700
      }).addTo(map);

      // Patient blue pulsing marker
      L.marker([patientLat, patientLon], {
        icon: L.divIcon({
          className: 'custom-patient-marker',
          html: `<div class="h-4.5 w-4.5 bg-blue-500 border-2 border-white rounded-full shadow animate-pulse flex items-center justify-center"><div class="h-1.5 w-1.5 bg-white rounded-full"></div></div>`
        })
      }).addTo(map).bindPopup('<b>Your Current Location</b>').openPopup();

      // Hospital markers
      hospitalsList.forEach(h => {
        const dist = getDistance(patientLat, patientLon, h.coords[0], h.coords[1]);
        L.marker(h.coords, {
          icon: L.divIcon({
            className: 'custom-hospital-marker',
            html: `<div class="h-6 w-6 bg-teal-600 border border-white rounded-full flex items-center justify-center text-[10px] text-white font-bold shadow hover:scale-110 transition-all">+</div>`
          })
        }).addTo(map).bindPopup(`<b>${h.name}</b><br/>${h.spec}<br/>Distance: ${dist} km`);
      });

      return () => {
        map.remove();
      };
    }
  }, [patientLat, patientLon]);

  const initiateBooking = (hosp) => {
    setTargetHospital(hosp);
    setShowConfirmModal(true);
  };

  const handleConfirmBooking = async () => {
    setIsBooking(true);
    try {
      const res = await fetch('http://localhost:5000/api/alerts/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          hospitalId: targetHospital.id,
          patientName: userProfile?.name || 'Citizen Patient',
          disease: predictionResult?.predictedDisease?.name || 'Symptom Triage Analysis',
          severity: predictionResult?.riskLevel || 'MEDIUM',
          eta: expectedVisitTime || '15 mins',
          symptoms: selectedSymptoms || ['Fever', 'Cough']
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowConfirmModal(false);
        setShowSuccessModal(true);
      } else {
        alert(data.error?.message || 'Pre-arrival booking failed.');
      }
    } catch (err) {
      alert(`Booking Error: ${err.message}`);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn text-slate-800">
      
      {/* 4 Stats Cards Grid at top */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-red-50 text-red-550 rounded-full flex items-center justify-center border border-red-100 shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Active Containment Zones</p>
            <h4 class="text-xl font-extrabold text-slate-800">3 Regions</h4>
          </div>
        </div>
        {/* Card 2 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center border border-amber-100 shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Critical Risk Outbreaks</p>
            <h4 class="text-xl font-extrabold text-slate-800">1 Alerts</h4>
          </div>
        </div>
        {/* Card 3 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center border border-blue-100 shrink-0">
            <Navigation className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Estimated Protected Pop.</p>
            <h4 class="text-xl font-extrabold text-slate-800">~14,200</h4>
          </div>
        </div>
        {/* Card 4 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center border border-teal-100 shrink-0">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Monitored Facilities</p>
            <h4 class="text-xl font-extrabold text-slate-800">4 Clinics</h4>
          </div>
        </div>
      </div>

      {/* Main Map + Details Panel Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Map with Legend card overlay */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-teal-600" />
              <div>
                <h3 className="text-base font-bold font-outfit text-slate-800">Baramati Satellite Surveillance map</h3>
                <p className="text-xs text-slate-500 mt-0.5">Interactive GIS satellite imagery containing active risk regions.</p>
              </div>
            </div>
            <button
              onClick={setBaramatiManual}
              className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                isBaramatiActive 
                  ? 'bg-teal-50 border border-teal-200 text-teal-700' 
                  : 'bg-white border border-slate-200 hover:border-slate-350 text-slate-600'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              Add Manually (Baramati)
            </button>
          </div>

          <div className="relative">
            {/* Map Canvas */}
            <div id="satellite-map-canvas" className="h-[400px] w-full rounded-2xl border border-slate-200 shadow-inner relative overflow-hidden z-10"></div>
            
            {/* Embedded design Map Legend Overlay */}
            <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur border border-slate-200 rounded-xl p-3.5 shadow-lg text-[10px] text-slate-700 space-y-2 max-w-[210px]">
              <p className="font-bold text-[9px] text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 mb-1">Map Legend</p>
              <div className="flex items-center gap-2.5">
                <div className="h-3 w-3 rounded-full bg-red-500/25 border border-red-500 shrink-0"></div>
                <span className="font-semibold">High Risk containment zone</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="h-3 w-3 rounded-full bg-amber-500/25 border border-amber-500 shrink-0"></div>
                <span className="font-semibold">Moderate Risk containment zone</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="h-3 w-3 rounded-full bg-emerald-500/25 border border-emerald-500 shrink-0"></div>
                <span className="font-semibold">Low Risk surveillance zone</span>
              </div>
              <div className="flex items-center gap-2.5 pt-0.5">
                <div className="h-4.5 w-4.5 bg-teal-600 text-white rounded flex items-center justify-center text-[9px] font-bold shrink-0">+</div>
                <span className="font-semibold">Healthcare Clinic / Hospital</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Containment Details panel matching screenshot */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Containment Details</h3>
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full border ${
                outbreakResult?.zone === 'red' || predictionResult?.riskLevel === 'HIGH' 
                  ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' 
                  : 'bg-amber-50 border-amber-200 text-amber-700'
              }`}>
                {predictionResult?.riskLevel || 'HIGH'} RISK
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Outbreak Category</span>
              <h4 className="text-base font-extrabold text-slate-800 leading-snug">
                {predictionResult?.predictedDisease?.name === 'Malaria' 
                  ? 'Vector-Borne Outbreak (Malaria Cluster)' 
                  : 'Respiratory Infection (Influenza / Influenza-like Illness)'}
              </h4>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Surveillance Reason</span>
              <p className="text-xs text-slate-550 leading-relaxed">
                Sharp 40% uptick in influenza-like illnesses and lower respiratory tract infections reported in rural health clusters over the past 14 days.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Common Symptoms Detected</span>
              <div className="flex flex-wrap gap-1.5">
                {['High Fever', 'Dry Cough', 'Shortness of breath', 'Fatigue'].map(s => (
                  <span key={s} className="bg-slate-100 border border-slate-200 text-slate-650 text-xs px-2.5 py-1 rounded-lg font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Recommended Community Precautions</span>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Wear face masks in public crowded spaces.</span>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Avoid proximity to vector stagnant waters.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <p className="text-[10px] text-slate-400 font-mono text-center">Containment Zone Radius: ~1.2 km</p>
          </div>
        </div>

      </div>

      {/* HOSPITALS NEAR ME */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Stethoscope className="h-5 w-5 text-teal-600" />
          <div>
            <h3 className="text-base font-bold font-outfit text-slate-800">Hospitals Near Me (Baramati)</h3>
            <p className="text-xs text-slate-500 mt-0.5">Select a clinical facility to book your pre-arrival queue alert.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hospitalsList.map((hosp, idx) => {
            const distance = getDistance(patientLat, patientLon, hosp.coords[0], hosp.coords[1]);
            return (
              <div key={idx} className="border border-slate-200 hover:border-slate-350 rounded-2xl p-4 transition-all bg-slate-50/20 flex flex-col justify-between shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 bg-teal-50 border border-teal-100 text-teal-600 rounded-lg flex items-center justify-center shrink-0">
                    <Stethoscope className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-800 truncate">{hosp.name}</h4>
                      <span className="text-[10px] text-teal-600 font-extrabold uppercase shrink-0">{distance} km</span>
                    </div>
                    <p className="text-[9px] text-slate-450 font-bold uppercase tracking-wider mt-0.5">{hosp.type}</p>
                    <p className="text-xs text-slate-500 mt-1.5">
                      <span className="font-semibold text-slate-700">Specialty: </span>
                      {hosp.spec}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => initiateBooking(hosp)}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold py-2 rounded-xl transition-all mt-4 active:scale-[0.98]"
                >
                  Book Pre-Arrival alert
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* CONFIRMATION MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl text-slate-800 animate-scaleUp">
            <div className="flex items-center gap-2 text-teal-600">
              <AlertCircle className="h-5 w-5" />
              <h3 className="text-base font-bold font-outfit">Confirm Pre-Arrival Booking</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to transmit a pre-arrival triage alert to <strong>{targetHospital?.name}</strong>? This will alert the hospital staff queue.
            </p>
            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => setShowConfirmModal(false)}
                className="w-1/2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2.5 rounded-xl border border-slate-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmBooking}
                disabled={isBooking}
                className="w-1/2 bg-teal-605 hover:bg-teal-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-sm transition-all"
              >
                {isBooking ? 'Sending Alert...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl text-slate-800 text-center animate-scaleUp">
            <div className="h-12 w-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-100">
              <CheckCircle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold font-outfit text-slate-800">Booking Confirmed!</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your pre-arrival triage alert has been confirmed and successfully sent to the reception queue at <strong>{targetHospital?.name}</strong>.
            </p>
            <button 
              onClick={() => setShowSuccessModal(false)}
              className="w-full bg-teal-605 hover:bg-teal-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
