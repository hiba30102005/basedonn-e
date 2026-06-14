window.RoomBookSeed = {
  rooms: [
    { id: 1, nom: 'Salle Atlas', capacite: 10, equipements: 'Projecteur, Tableau blanc, Climatisation', image: 'salle 1.png' },
    { id: 2, nom: 'Salle Majorelle', capacite: 6, equipements: 'Écran TV, Visioconférence, Wi-Fi', image: 'salle 2.png' },
    { id: 3, nom: 'Auditorium', capacite: 45, equipements: 'Sonorisation complète, Micro, Vidéoprojecteur 4K', image: 'salle 3.png' },
    { id: 4, nom: 'Box Focus 1', capacite: 2, equipements: "Écran d'appoint, Isolation phonique", image: 'salle 2.png' },
  ],
  employees: [
    { id: 1, nom: 'Karim Bennani', email: 'k.bennani@roombook.ma', departement: 'Informatique' },
    { id: 2, nom: 'Sanaa Idrissi', email: 's.idrissi@roombook.ma', departement: 'Ressources Humaines' },
    { id: 3, nom: 'Youssef Chraibi', email: 'y.chraibi@roombook.ma', departement: 'Marketing' },
    { id: 4, nom: 'Nadia Elfassi', email: 'n.elfassi@roombook.ma', departement: 'Finance' },
    { id: 5, nom: 'Omar Tazi', email: 'o.tazi@roombook.ma', departement: 'Développement' },
  ],
  reservations: [
    { id: 1, salle_id: 1, employe_id: 1, date_reservation: '2026-06-13', heure_debut: '09:00', heure_fin: '10:30', titre: 'Lancement campagne Q3', statut: 'confirmee' },
    { id: 2, salle_id: 2, employe_id: 2, date_reservation: '2026-06-13', heure_debut: '10:00', heure_fin: '11:00', titre: 'Code review sprint 4', statut: 'confirmee' },
    { id: 3, salle_id: 3, employe_id: 3, date_reservation: '2026-06-13', heure_debut: '14:00', heure_fin: '15:00', titre: 'Entretien candidat', statut: 'en_attente' },
    { id: 4, salle_id: 1, employe_id: 4, date_reservation: '2026-06-14', heure_debut: '09:00', heure_fin: '10:00', titre: 'Clôture budgétaire', statut: 'confirmee' },
    { id: 5, salle_id: 2, employe_id: 5, date_reservation: '2026-06-14', heure_debut: '11:00', heure_fin: '12:30', titre: 'Démo client', statut: 'confirmee' },
    { id: 6, salle_id: 1, employe_id: 3, date_reservation: '2026-06-15', heure_debut: '14:00', heure_fin: '16:00', titre: 'Ajustements Design', statut: 'en_attente' },
  ],
};
