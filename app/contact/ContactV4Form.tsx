'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Paperclip, CheckCircle2} from 'lucide-react';
import styles from './ContactV4.module.css';
import {trackGalleryEvent} from '../../lib/gallery/analytics';

const confirmations:Record<string,{label:string;message:string;note?:string}>={
  'General inquiry':{label:'Inquiry received',message:'The gallery will respond to your inquiry at the earliest opportunity.'},
  'Private viewing':{label:'Viewing request received',message:'The gallery will contact you at the earliest opportunity to arrange your private viewing.',note:'Your appointment is confirmed only when the gallery contacts you.'},
  'Artwork inquiry':{label:'Artwork inquiry received',message:'The gallery will respond with further information about your selected artwork at the earliest opportunity.'},
  'Collaboration':{label:'Collaboration inquiry received',message:'The gallery will review your collaboration proposal and get back to you at the earliest opportunity.'},
  'Artist portfolio':{label:'Portfolio submission received',message:'The gallery will review your artist portfolio and contact you if there is a suitable opportunity.'},
  'Other':{label:'Message received',message:'The gallery will respond to your message at the earliest opportunity.'}
};
type Props={selectedArtwork?:string;viewing?:boolean;initialSubject?:string};
export default function ContactV4Form({selectedArtwork,viewing=false,initialSubject}:Props){
  const [subject,setSubject]=useState(initialSubject==='Artist portfolio'?'Artist portfolio':initialSubject==='Collaboration'?'Collaboration':viewing?'Private viewing':selectedArtwork?'Artwork inquiry':'General inquiry');
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState('');
  const [sent,setSent]=useState<string|null>(null);
  const [notificationConfirmed,setNotificationConfirmed]=useState(true);
  const validArtwork=selectedArtwork&&/^\d+$/.test(selectedArtwork)?selectedArtwork:undefined;
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    const form=e.currentTarget;
    const fields=Object.fromEntries(new FormData(form));
    const message=String(fields.message||'').trim();
    const artistSubmission=subject==='Artist portfolio';
    const payload={
      name:String(fields.name||'').trim(),
      email:String(fields.email||'').trim(),
      phone:'',
      subject,
      message:subject+': '+message,
      preferred_date:fields.preferred_date||'',
      artwork_id:selectedArtwork||'',
      website:String(fields.website||''),
      consent:fields.consent==='on'
    };
    setBusy(true);setFeedback('');
    try{
      let response:Response;
      if(artistSubmission){
        const data=new FormData();
        const portfolioLink=String(fields.portfolio_link||'').trim();
        let total=0;
        for(const field of ['resume','portfolio']){
          const file=fields[field];
          if(!(file instanceof File)||!file.size)continue;
          const allowed=field==='resume'?['application/pdf']:['application/pdf','image/jpeg','image/png'];
          if(!allowed.includes(file.type))throw Error('Please use PDF for your résumé, and PDF, JPG or PNG for your portfolio.');
          total+=file.size;data.append(field,file);
        }
        if(total>3_500_000)throw Error('Attachments must be 3.5 MB or less in total. For a larger portfolio, use the portfolio link field.');
        if(portfolioLink){
          const url=new URL(portfolioLink);
          if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error('Please enter a valid public portfolio link.');
          payload.message+='\n\nPortfolio link: '+url.href;
        }
        if(!total&&!portfolioLink)throw Error('Please attach a résumé or portfolio, or provide a portfolio link.');
        data.set('inquiry',JSON.stringify(payload));
        response=await fetch('/api/gallery/portfolio',{method:'POST',body:data});
      }else{
        response=await fetch('/api/gallery/inquire',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      }
      const json=await response.json().catch(()=>({})) as {error?:string;emailSent?:boolean};
      if(!response.ok)throw new Error(json.error||'Unable to send inquiry');
      if(artistSubmission&&json.emailSent!==true)throw Error('The documents could not be delivered by email. Please try again or email studioseraai@gmail.com directly.');
      setNotificationConfirmed(json.emailSent===true);
      trackGalleryEvent('generate_lead',subject);
      form.reset();
      setSent(subject);
      setFeedback('');
    }catch(error){
      setFeedback(error instanceof Error?error.message:'Unable to send your message. Please try again.');
    }finally{setBusy(false);}
  }
  if(sent){
    const confirmation=confirmations[sent]||confirmations['General inquiry'];
    return <div className={styles.success}>
      <div role="status">
        <CheckCircle2 className={styles.successIcon} aria-hidden="true"/>
        <span className={styles.successLabel}>{confirmation.label}</span>
        <h2>Thank you for contacting <em>Studio Seraai.</em></h2>
        <p>{confirmation.message}</p>
        {confirmation.note&&<p className={styles.successNote}>{confirmation.note}</p>}
        {!notificationConfirmed&&<p className={styles.successNote}>Your request was saved successfully. If you need a faster response, you can also <a href="https://wa.me/923001737224" target="_blank" rel="noopener noreferrer">contact our gallery on WhatsApp</a>. Please do not submit the same form again.</p>}
      </div>
      <button type="button" className={styles.send} onClick={()=>{setSent(null);setFeedback('');}}>Send another message <span aria-hidden="true">→</span></button>
    </div>;
  }
  return <form className={styles.form} onSubmit={submit}>
    <label htmlFor="contact-name">YOUR NAME *</label>
    <input id="contact-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={120} required/>
    <label htmlFor="contact-email">EMAIL ADDRESS *</label>
    <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required/>
    <label htmlFor="contact-subject">SUBJECT *</label>
    <select id="contact-subject" name="subject" value={subject} onChange={e=>setSubject(e.target.value)} disabled={busy} required>
      <option value="General inquiry">General inquiry</option>
      <option value="Private viewing">Private viewing</option>
      <option value="Artwork inquiry">Artwork inquiry</option>
      <option value="Collaboration">Collaboration</option>
      <option value="Artist portfolio">Artist portfolio submission</option>
      <option value="Other">Other</option>
    </select>
    {subject==='Private viewing'&&<><label htmlFor="contact-date">PREFERRED VIEWING DATE (OPTIONAL)</label><input id="contact-date" name="preferred_date" type="date"/></>}
    {validArtwork&&<p className={styles.note}>Selected artwork: <Link href={'/artworks/'+validArtwork}>View artwork (reference {validArtwork})</Link></p>}
    <label htmlFor="contact-message">YOUR MESSAGE *</label>
    <textarea id="contact-message" name="message" rows={4} minLength={10} maxLength={4000} defaultValue={validArtwork&&subject==='Artwork inquiry'?'Hello, I would like to know the price and availability of this artwork.':''} required/>
    {subject==='Artist portfolio'&&<fieldset className={styles.attachments}>
      <legend><Paperclip size={16} aria-hidden="true"/> Résumé &amp; portfolio</legend>
      <label htmlFor="contact-resume">RÉSUMÉ / CV (PDF)</label>
      <input id="contact-resume" name="resume" type="file" accept="application/pdf,.pdf" disabled={busy}/>
      <label htmlFor="contact-portfolio">PORTFOLIO (PDF, JPG OR PNG)</label>
      <input id="contact-portfolio" name="portfolio" type="file" accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" disabled={busy}/>
      <p className={styles.attachmentNote}>Up to 3.5 MB combined. For larger portfolios, share a public link below.</p>
      <label htmlFor="contact-portfolio-link">PORTFOLIO LINK (OPTIONAL)</label>
      <input id="contact-portfolio-link" name="portfolio_link" type="url" placeholder="https://…" maxLength={1000} disabled={busy}/>
      <p className={styles.attachmentNote}>Attach at least one document or provide a portfolio link. Documents are emailed privately to the gallery.</p>
    </fieldset>}
    <label className={styles.honeypot} aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <label className={styles.consent}><input type="checkbox" name="consent" required/><span>I agree to be contacted about my inquiry. <Link href="/privacy">Privacy information</Link>.</span></label>
    {feedback&&<p role="alert" className={styles.error}>{feedback}</p>}
    <button type="submit" disabled={busy} className={styles.send}>{busy?'SENDING…':subject==='Artist portfolio'?'SUBMIT YOUR PORTFOLIO':'SEND MESSAGE'} <span aria-hidden="true">→</span></button>
    {subject==='Private viewing'&&<p className={styles.note}>Your visit is confirmed only after the gallery contacts you.</p>}
  </form>;
}
