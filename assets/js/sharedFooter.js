/* Pembroke PokéTitans — shared public footer v1
 * Edit the content below to update every page that loads this script.
 * Existing page-specific styles and footer fallback remain in place.
 */
(() => {
    'use strict';

    const communityName = 'Pembroke PokéTitans';
    const communityDescription = 'Serving the Pokémon GO community in Pembroke, Massachusetts, and surrounding towns, with members from Hanson, Halifax, Hanover, Norwell, Plympton, Marshfield, Whitman and Rockland.';
    const logoPath = '/assets/images/permanent/logo.png';

    function renderSharedFooter() {
        const footer = document.querySelector('footer[data-shared-footer]');
        if (!footer) return;

        const content = document.createElement('div');
        content.className = 'container footer';

        const logo = document.createElement('img');
        logo.src = logoPath;
        logo.alt = communityName + ' logo';
        const title = document.createElement('h3');
        title.textContent = communityName;
        const description = document.createElement('p');
        description.textContent = communityDescription;
        const copyright = document.createElement('p');
        copyright.textContent = `© ${new Date().getFullYear()} ${communityName}`;

        content.append(logo, title, description, copyright);
        footer.replaceChildren(content);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderSharedFooter, { once: true });
    } else {
        renderSharedFooter();
    }
})();
