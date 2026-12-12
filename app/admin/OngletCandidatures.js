'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api-client';
export default function OngletCandidatures() {
  const [donnees,setDonnees]=useState(null);
  const [message,setMessage]=useState('');
  const [occupe,setOccupe]=useState(false);
  const [recherche,setRecherche]=useState('');
  const charger=useCallback(async()=>{
    try {
      const {ok,donnees:d}=await api('/api/admin/candidatures');
      if(!ok)throw new Error(d.erreur || 'Chargement impossible.');
      setDonnees(d);
    } catch(e){setMessage(e.message);}
  },[]);
  useEffect(()=>{charger();},[charger]);
  async function action(c,type) {
    if(type==='supprimer' && !confirm('Supprimer cette candidature et son CV joint ?'))return;
    setOccupe(true);setMessage('');
    try {
      const url=`/api/admin/candidatures/${encodeURIComponent(c.id)}`;
      const result=await api(type==='renvoyer' ? url+'/renvoyer' : url,{
        method:type==='supprimer'?'DELETE':type==='renvoyer'?'POST':'PATCH',
        ...(type==='lu'?{body:JSON.stringify({lu:!c.lu})}:{})
      });
      if(!result.ok)throw new Error(result.donnees.erreur || 'Opération impossible.');
      setMessage(result.donnees.message || 'Dossier mis à jour.');
      await charger();
    } catch(e){setMessage(e.message);} finally{setOccupe(false);}
  }
  return <section className="admin-section">
    <h3>Candidatures — Travailler avec nous</h3>
    <p>Les dossiers sont conservés ici, indépendamment des notifications par e-mail.</p>
    {donnees?.email && <p className="aide-section">{donnees.email.info}</p>}
    {message && <p role="status">{message}</p>}
    <div className="actions">
      <button className="mini-bouton" onClick={charger} disabled={occupe}>Actualiser les candidatures</button>
    </div>
    <div className="champ">
      <label htmlFor="recherche-candidatures">Rechercher par nom, e-mail ou domaine</label>
      <input id="recherche-candidatures" value={recherche} onChange={e=>setRecherche(e.target.value)} />
    </div>
    {!donnees && <p>Chargement des candidatures…</p>}
    {donnees && !(donnees.candidatures || []).length && <p>Aucune candidature enregistrée pour le moment.</p>}
    {(donnees?.candidatures || []).filter(c=>`${c.nom} ${c.prenom} ${c.email} ${c.domaine}`.toLowerCase().includes(recherche.toLowerCase())).map(c=>{
      const cv=c.lienCv || c.lien_cv || '';
      const notification=donnees.notifications?.[c.id];
      return <article className="item-bloc" key={c.id}>
        <h4>{c.prenom} {c.nom} — {c.lu?'Lu':'Nouveau'}</h4>
        <p>{c.domaine} · {c.typeCollaboration || c.type_collaboration} · {c.recuLe || c.recu_le}</p>
        <p><a href={`mailto:${c.email}`}>{c.email}</a> · {c.telephone} · {c.ville}</p>
        <p>Expérience : {c.experience || 'Non précisée'} · Disponibilité : {c.disponibilite || 'Non précisée'}</p>
        {c.dateNaissance && <p>Date de naissance : {c.dateNaissance}</p>}
        <p style={{whiteSpace:'pre-wrap'}}>{c.message}</p>
        <p>Notification : {notification ? notification.ok?'acceptée par le transport e-mail':'non envoyée — dossier conservé ici':'statut inconnu pour ce dossier'}</p>
        <div className="actions">
          {cv.startsWith('cv:') && <a className="mini-bouton" href={`/api/admin/candidatures/${encodeURIComponent(c.id)}/cv`}>Télécharger le CV PDF</a>}
          {/^https?:\/\//i.test(cv) && <a className="mini-bouton" href={cv} target="_blank" rel="noopener noreferrer">Ouvrir le CV / portfolio</a>}
          <button className="mini-bouton" disabled={occupe} onClick={()=>action(c,'lu')}>{c.lu?'Marquer non lu':'Marquer lu'}</button>
          <button className="mini-bouton" disabled={occupe} onClick={()=>action(c,'renvoyer')}>Renvoyer la notification</button>
          <button className="mini-bouton danger" disabled={occupe} onClick={()=>action(c,'supprimer')}>Supprimer le dossier</button>
        </div>
      </article>;
    })}
  </section>;
}
