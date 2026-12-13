// Two small landscape illustrations shared by the personal sections.
function Gulls() {
  return <path d="M0 0q8-2 13 5 1-8 10-11 M28 10q6-1 9 4 1-6 8-8 M-18 17q5-2 8 2 1-5 7-7"
    fill="none" stroke="#244551" strokeWidth="2.5" strokeLinecap="round" />;
}

export function Waterfront() {
  const houses = [
    [109,91,54,'#df7554'],[163,69,48,'#f5bf50'],[211,83,60,'#739cae'],
    [271,57,54,'#c95c45'],[325,78,48,'#e9ab60'],[373,95,43,'#578782'],
  ] as const;
  return (
    <svg className="personal-art" viewBox="0 0 460 232" aria-hidden="true">
      <circle cx="91" cy="83" r="44" fill="#ffc35e"/>
      <g transform="translate(173 34)"><Gulls/></g>
      <path fill="#dae6df" d="M13 174v-38h28v-16h33v-17h44v71h260v-44h51v16h21v28Z"/>
      {houses.map(([x,y,w,paint],i)=><g key={x} transform={`translate(${x} ${y})`}>
        <path d={`M0 0l${w/2} -24L${w} 0V${172-y}H0Z`} fill={paint}/>
        <path d={`M-2 0L${w/2} -24L${w+2} 0`} stroke="#303f46" strokeWidth="4" fill="none"/>
        <rect x={w/2-4} y="-12" width="8" height="10" fill="#fff9df"/>
        <path fill="#304959" d={`M${w/2-6} ${150-y}h12v22h-12Z`}/>
        {Array.from({length:i===3?4:3},(_,row)=>[.23,.5,.77].map((f,col)=>
          <g key={row+'-'+col} transform={`translate(${w*f-4} ${7+row*20})`}>
            <rect width="8" height="12" fill="#314f5d" stroke="#fff7df" strokeWidth="1.7"/>
            <path d="M0 5H8" stroke="#fff7df" strokeWidth="1.2"/>
          </g>))}
        <path d={`M4 ${179-y}h${w-9}l-8 18h-${w-22}Z`} fill={paint} opacity=".28"/>
      </g>)}
      <path fill="#355665" d="M10 171h440v5H10Z"/>
      <path d="M22 184h91m-82 8h166m-78 9h143m28-16h149m-191 10h160m-189 14h76m-184 6h97" stroke="#5597a0" strokeWidth="3.2" strokeLinecap="round"/>
      <g stroke="#233f4c" strokeLinejoin="round">
        <path d="M91 186V69m1 7 50 103M90 79l-47 102" fill="none" strokeWidth="2.4"/>
        <path d="M87 92v76H47Z M96 105v60h33Z" fill="#fff8dc"/>
        <path d="M91 69l22 6-22 6" fill="#d54c35"/>
        <path d="M30 178q63 10 126 0l-17 15H48Z" fill="#233f4c"/>
        <path d="M302 180h85l-14 10h-60Z" fill="#c44e35"/>
        <path d="M322 180l5-14h31l6 14" fill="#fff7e5"/>
      </g>
    </svg>
  );
}

export function Lake() {
  return (
    <svg className="personal-art" viewBox="0 0 460 232" aria-hidden="true">
      <circle cx="313" cy="73" r="47" fill="#ffb55b"/>
      <g transform="translate(209 44)"><Gulls/></g>
      <path fill="#accac1" d="M0 118Q50 100 102 73T238 97Q300 122 378 93T460 96V151H0Z"/>
      <path fill="#719f94" d="M0 137Q65 150 174 118T335 115L460 83V150H0Z"/>
      <path fill="#37766e" d="M0 128Q107 104 215 151H0ZM259 151Q329 113 460 108V151Z"/>
      {[18,43,63,82,113,135,155,327,348,371,394,420,438].map((x,i)=>
        <path key={x} fill={i%3?'#204f4c':'#2d6560'} transform={`translate(${x} 148) scale(${.52+Math.abs(235-x)/260*(1+.49*Math.sin(i*4))})`}
          d="M-2 0v-10h-12l7-13h-5l8-14h-5l9-23 10 23H5l7 14H8l8 13H2V0Z"/>)}
      <path d="M0 148h460v21l-105 10-17 16-96 28H90l55-20-113-13 61-15-93-8Z" fill="#9dcfd1"/>
      <path d="M3 158h104m-67 7h28m256-8h121m-82 8h42M92 189h46m155 6h43m-151 16h73" stroke="#e5f5ef" strokeWidth="3" strokeLinecap="round"/>
      <path d="M142 177q88 16 169-1l-20 17H164Z" fill="#d85735" stroke="#64372a" strokeWidth="2"/>
      <path d="M208 183q-2-25 12-28 10 0 13 29" fill="#233d49"/>
      <circle cx="221" cy="150" r="7" fill="#ac5435"/>
      <path d="M211 148q6-15 17-3l6 3Z" fill="#243e48"/>
      <path d="M214 163l16 12 13-6" fill="none" stroke="#ffb040" strokeWidth="6"/>
      <path d="M211 154l51 47" stroke="#653d2f" strokeWidth="3"/>
      <path d="M244 189q-1-8 7-5l18 15-7 8Z" fill="#824731"/>
    </svg>
  );
}
