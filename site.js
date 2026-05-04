

document.addEventListener('DOMContentLoaded', function () {


    /* PARTIE 1 — HEADER SCROLL*/
    const header = document.querySelector('header');
    if (header) {
        window.addEventListener('scroll', function () {
            header.classList.toggle('scrolled', window.scrollY > 50);
        });
    }


    /* PARTIE 2 — COMPTEUR PANIER dans la navigation */
    function mettreAJourCompteurPanier() {
        const panier = JSON.parse(localStorage.getItem('monPanier')) || [];
        // Additionne toutes les quantités
        const total = panier.reduce(function (acc, art) {
            return acc + art.quantite;
        }, 0);
        const lien = document.querySelector('a[href="panier.html"]');
        if (lien) {
            lien.textContent = total > 0 ? 'Panier (' + total + ')' : 'Panier';
        }
    }
    mettreAJourCompteurPanier();


    /*PARTIE 3 — AJOUTER AU PANIER*/
    window.ajouterAuPanier = function (nom, prix) {
        let panier = JSON.parse(localStorage.getItem('monPanier')) || [];

        // Si le produit existe déjà dans le panier : on augmente la quantité
        let trouve = false;
        for (let i = 0; i < panier.length; i++) {
            if (panier[i].nom === nom) {
                panier[i].quantite++;
                trouve = true;
                break;
            }
        }
        // Sinon on l'ajoute comme nouvel article
        if (!trouve) {
            panier.push({ nom: nom, prix: prix, quantite: 1 });
        }

        localStorage.setItem('monPanier', JSON.stringify(panier));
        mettreAJourCompteurPanier();
        afficherToast('+ ' + nom + ' ajouté au panier');
    };

    /* Affiche un message temporaire en bas à droite (toast) */
    function afficherToast(texte) {
        let t = document.getElementById('sw-toast');
        if (t) t.remove();
        t = document.createElement('div');
        t.id = 'sw-toast';
        t.textContent = texte;
        t.style.cssText =
            'position:fixed;bottom:30px;right:30px;background:#000;color:#fff;' +
            'padding:15px 25px;font-size:12px;text-transform:uppercase;letter-spacing:1px;' +
            'z-index:9999;animation:swFadeIn .3s ease;pointer-events:none;';
        document.body.appendChild(t);
        setTimeout(function () { if (t.parentNode) t.remove(); }, 2500);
    }

    /* Animation CSS pour le toast — injectée une seule fois */
    if (!document.getElementById('sw-style')) {
        const s = document.createElement('style');
        s.id = 'sw-style';
        s.textContent =
            '@keyframes swFadeIn{from{opacity:0;transform:translateY(10px)}' +
            'to{opacity:1;transform:translateY(0)}}';
        document.head.appendChild(s);
    }


    /* PARTIE 4 — BOUTON "AJOUTER" SUR PAGES PRODUIT INDIVIDUEL */
    const btnAjouter = document.querySelector('.ajouter');
    if (btnAjouter) {
        btnAjouter.addEventListener('click', function () {
            const h1     = document.querySelector('.produit-detail h1');
            const prixEl = document.querySelector('.produit-prix');
            const taille = document.querySelector('#taille');
            if (!h1 || !prixEl) return;
            const nom     = h1.textContent.trim();
            // Extrait le nombre depuis "125 €"
            const montant = parseFloat(
                prixEl.textContent.replace(/[^\d,]/g, '').replace(',', '.')
            );
            const sufx = taille ? ' — Taille ' + taille.value : '';
            ajouterAuPanier(nom + sufx, montant);
        });
    }


    /*  PARTIE 5 — BASE DE DONNÉES PRODUITS*/
    const TOUS_LES_PRODUITS = [
        // --- JEANS ---
        { nom: 'Jean déchiré',        prix: 125, page: 'jeandechire.html',  categorie: 'jean',       img: 'WhatsApp Image 2026-03-09 at 19.21.36.jpeg' },
        { nom: 'Jean bande coté',     prix: 110, page: 'jeancote.html',     categorie: 'jean',       img: 'WhatsApp Image 2026-03-09 at 19.27.35.jpeg' },
        { nom: 'Jean détail python',  prix: 100, page: 'jeandetail.html',   categorie: 'jean',       img: 'WhatsApp Image 2026-03-17 at 00.42.30.jpeg' },
        { nom: 'Jean bande derrière', prix: 150, page: 'jeanderriere.html', categorie: 'jean',       img: 'WhatsApp Image 2026-03-18 at 14.08.27 (1).jpeg' },
        { nom: 'Jean patch déchiré',  prix: 180, page: 'jeanpatch.html',    categorie: 'jean',       img: 'WhatsApp Image 2026-03-18 at 14.08.27 (2).jpeg' },
        { nom: 'Jean taille basse',   prix: 100, page: 'jeanbasse.html',    categorie: 'jean',       img: 'WhatsApp Image 2026-03-09 at 19.00.26.jpeg' },
        // --- ACCESSOIRES ---
        { nom: 'Casquette patch',     prix: 60,  page: 'casquette.html',    categorie: 'accessoire', img: 'WhatsApp Image 2026-05-02 at 00.31.42.jpeg' },
        { nom: 'Chapeau patch',       prix: 80,  page: 'chapeau.html',      categorie: 'accessoire', img: 'WhatsApp Image 2026-05-02 at 00.31.38.jpeg' },
        { nom: 'Bonnet jean',         prix: 60,  page: 'bonnet.html',       categorie: 'accessoire', img: 'WhatsApp Image 2026-05-02 at 00.31.34.jpeg' },
        { nom: 'Claquette jean',      prix: 40,  page: 'claquette.html',    categorie: 'accessoire', img: 'WhatsApp Image 2026-05-02 at 00.31.30.jpeg' },
        { nom: 'Coque patch',         prix: 30,  page: 'coque.html',        categorie: 'accessoire', img: 'WhatsApp Image 2026-05-02 at 00.26.04.jpeg' },
        { nom: 'Sac jean',            prix: 100, page: 'sac.html',          categorie: 'accessoire', img: 'WhatsApp Image 2026-05-02 at 00.25.15.jpeg' },
    ];


    /*  PARTIE 6 — RECHERCHE GLOBALE + MODALE DE RÉSULTATS */

    /* Crée la fenêtre modale une seule fois dans le DOM */
    function creerModaleRecherche() {
        if (document.getElementById('modale-recherche')) return;

        const modale = document.createElement('div');
        modale.id = 'modale-recherche';
        modale.style.cssText =
            'display:none;position:fixed;top:0;left:0;width:100%;height:100%;' +
            'background:rgba(0,0,0,.65);z-index:5000;backdrop-filter:blur(5px);' +
            'overflow-y:auto;padding:100px 20px 60px;box-sizing:border-box;';

        modale.innerHTML =
            '<div style="background:#fff;max-width:860px;margin:0 auto;padding:40px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;' +
                'margin-bottom:30px;border-bottom:2px solid #000;padding-bottom:20px;">' +
                    '<p id="modale-titre" style="font-size:13px;text-transform:uppercase;' +
                    'letter-spacing:2px;font-weight:600;margin:0;"></p>' +
                    '<button id="btn-fermer-modale" style="background:none;border:none;' +
                    'font-size:30px;cursor:pointer;line-height:1;padding:0;">×</button>' +
                '</div>' +
                '<div id="modale-resultats" style="display:grid;' +
                'grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:30px;"></div>' +
            '</div>';

        document.body.appendChild(modale);

        modale.addEventListener('click', function (e) {
            if (e.target === modale) fermerModale();
        });
        document.getElementById('btn-fermer-modale').addEventListener('click', fermerModale);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') fermerModale();
        });
    }

    function ouvrirModale() {
        const m = document.getElementById('modale-recherche');
        if (m) { m.style.display = 'block'; document.body.style.overflow = 'hidden'; }
    }
    function fermerModale() {
        const m = document.getElementById('modale-recherche');
        if (m) { m.style.display = 'none'; document.body.style.overflow = ''; }
    }

    /* Fonction principale de recherche — appelée par le bouton loupe */
    window.rechercher = function () {
        const input = document.getElementById('rechinput');
        if (!input) return;
        const terme = input.value.trim().toLowerCase();
        if (terme === '') return;

        creerModaleRecherche();

        // Filtrage : nom, catégorie ou prix
        const resultats = TOUS_LES_PRODUITS.filter(function (p) {
            return (
                p.nom.toLowerCase().includes(terme) ||
                p.categorie.toLowerCase().includes(terme) ||
                String(p.prix).includes(terme)
            );
        });

        // Affichage du titre de la modale
        const titre = document.getElementById('modale-titre');
        titre.textContent = resultats.length === 0
            ? 'Aucun résultat pour "' + input.value.trim() + '"'
            : resultats.length + ' résultat' + (resultats.length > 1 ? 's' : '') +
              ' pour "' + input.value.trim() + '"';

        const zone = document.getElementById('modale-resultats');
        zone.innerHTML = '';

        if (resultats.length === 0) {
            const msg = document.createElement('p');
            msg.style.cssText =
                'grid-column:1/-1;text-align:center;color:#888;font-size:13px;' +
                'text-transform:uppercase;letter-spacing:1px;padding:50px 0;';
            msg.textContent = 'Essayez "jean", "casquette", "sac"…';
            zone.appendChild(msg);
        } else {
            // Création d'une carte par produit trouvé
            resultats.forEach(function (produit) {
                const carte = document.createElement('div');
                carte.style.cssText = 'display:flex;flex-direction:column;';

                const lien = document.createElement('a');
                lien.href = produit.page;
                lien.style.cssText = 'text-decoration:none;color:inherit;display:block;';

                const imgDiv = document.createElement('div');
                imgDiv.style.cssText = 'width:100%;height:220px;overflow:hidden;background:#f5f5f5;';
                const img = document.createElement('img');
                img.src   = produit.img;
                img.alt   = produit.nom;
                img.style.cssText = 'width:100%;height:100%;object-fit:cover;transition:transform .4s;';
                img.addEventListener('mouseover', function () { this.style.transform = 'scale(1.05)'; });
                img.addEventListener('mouseout',  function () { this.style.transform = 'scale(1)'; });
                imgDiv.appendChild(img);

                const info = document.createElement('div');
                info.style.cssText = 'padding:12px 0 8px;';
                info.innerHTML =
                    '<p style="font-size:11px;text-transform:uppercase;letter-spacing:1px;' +
                    'margin:0 0 4px;font-weight:600;">' + produit.nom + '</p>' +
                    '<p style="font-size:13px;color:#333;margin:0;">' + produit.prix + ' €</p>';

                lien.appendChild(imgDiv);
                lien.appendChild(info);

                const btnAjout = document.createElement('button');
                btnAjout.textContent = 'Ajouter au panier';
                btnAjout.style.cssText =
                    'width:100%;padding:11px;background:#000;color:#fff;border:none;' +
                    'font-size:11px;text-transform:uppercase;letter-spacing:1px;cursor:pointer;' +
                    'transition:background .2s;';
                btnAjout.addEventListener('mouseover', function () { this.style.background = '#333'; });
                btnAjout.addEventListener('mouseout',  function () { this.style.background = '#000'; });
                btnAjout.addEventListener('click', function () {
                    ajouterAuPanier(produit.nom, produit.prix);
                });

                carte.appendChild(lien);
                carte.appendChild(btnAjout);
                zone.appendChild(carte);
            });
        }

        ouvrirModale();
        const sugg = document.getElementById('sw-suggestions');
        if (sugg) sugg.remove();
    };


    /* PARTIE 7 — SUGGESTIONS EN TEMPS RÉEL*/
    const champRecherche = document.getElementById('rechinput');
    if (champRecherche) {

        champRecherche.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') rechercher();
        });

        champRecherche.addEventListener('input', function () {
            const terme = this.value.trim().toLowerCase();
            let sugg = document.getElementById('sw-suggestions');

            if (terme.length < 2) {
                if (sugg) sugg.remove();
                return;
            }

            const matches = TOUS_LES_PRODUITS.filter(function (p) {
                return p.nom.toLowerCase().includes(terme);
            }).slice(0, 6);

            if (!sugg) {
                sugg = document.createElement('ul');
                sugg.id = 'sw-suggestions';
                sugg.style.cssText =
                    'position:absolute;top:calc(100% + 4px);left:0;background:#fff;' +
                    'border:1px solid #000;list-style:none;padding:0;margin:0;' +
                    'width:100%;min-width:260px;z-index:2000;' +
                    'box-shadow:0 8px 20px rgba(0,0,0,.12);';
                const parent = champRecherche.parentElement;
                parent.style.position = 'relative';
                parent.appendChild(sugg);
            }

            sugg.innerHTML = '';
            if (matches.length === 0) { sugg.remove(); return; }

            matches.forEach(function (produit) {
                const li = document.createElement('li');
                li.style.cssText =
                    'padding:12px 16px;cursor:pointer;font-size:12px;text-transform:uppercase;' +
                    'letter-spacing:.8px;border-bottom:1px solid #eee;display:flex;' +
                    'justify-content:space-between;align-items:center;background:#fff;';

                const nomSpan = document.createElement('span');
                nomSpan.textContent = produit.nom;
                const prixSpan = document.createElement('span');
                prixSpan.style.color = '#888';
                prixSpan.textContent = produit.prix + ' €';

                li.appendChild(nomSpan);
                li.appendChild(prixSpan);
                li.addEventListener('mouseover', function () { this.style.background = '#f5f5f5'; });
                li.addEventListener('mouseout',  function () { this.style.background = '#fff'; });
                li.addEventListener('click', function () {
                    champRecherche.value = produit.nom;
                    rechercher();
                });
                sugg.appendChild(li);
            });
        });

        // Ferme les suggestions si clic ailleurs
        document.addEventListener('click', function (e) {
            const sugg = document.getElementById('sw-suggestions');
            if (sugg && !champRecherche.parentElement.contains(e.target)) {
                sugg.remove();
            }
        });
    }

}); // fin DOMContentLoaded
