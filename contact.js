
   //Validation du formulaire de contact
   

document.addEventListener('DOMContentLoaded', function () {

    const formContact = document.getElementById('form-contact');
    const statut      = document.getElementById('message-statut');

    if (!formContact) return;

    formContact.addEventListener('submit', function (event) {
        // Empêche le rechargement de la page
        event.preventDefault();

        const nom        = document.getElementById('nom').value.trim();
        const email      = document.getElementById('email').value.trim();
        const commentaire = document.getElementById('commentaire').value.trim();

        // Regex email — 
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        // Vérification : nom obligatoire
        if (nom === '') {
            statut.textContent = '⚠ Veuillez entrer votre nom.';
            statut.style.color = '#c0392b';
            return;
        }

        // Vérification : email obligatoire et valide
        if (email === '') {
            statut.textContent = '⚠ L\'email est obligatoire.';
            statut.style.color = '#c0392b';
            return;
        }
        if (!emailRegex.test(email)) {
            statut.textContent = '⚠ Adresse email invalide.';
            statut.style.color = '#c0392b';
            return;
        }

        // Vérification : commentaire obligatoire
        if (commentaire === '') {
            statut.textContent = '⚠ Veuillez écrire un message.';
            statut.style.color = '#c0392b';
            return;
        }

        // Tout est valide : message de confirmation
        statut.textContent = '✓ Merci ' + nom + ', votre message a bien été envoyé !';
        statut.style.color = '#27ae60';

        // Réinitialisation du formulaire
        formContact.reset();
        console.log('Formulaire contact envoyé — email : ' + email);
    });

});