/**
 * Cognomi e nomi diffusi in Italia, usati solo per proporre un esempio
 * plausibile quando si decodifica un codice fiscale (le lettere di cognome
 * e nome non permettono di risalire al nominativo reale).
 */

export const cognomiComuni = [
    'Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci',
    'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa',
    'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Santoro', 'Mariani',
    'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini', 'Leone', 'Longo', 'Gentile',
    'Martinelli', 'Vitale', 'Lombardo', 'Serra', 'Coppola', 'De Santis', "D'Angelo", 'Marchetti',
    'Parisi', 'Villa', 'Conte', 'Ferraro', 'Ferri', 'Fabbri', 'Bianco', 'Marini',
    'Grasso', 'Valentini', 'Messina', 'Sala', 'De Angelis', 'Gatti', 'Pellegrini', 'Palumbo',
    'Sanna', 'Farina', 'Rizzi', 'Monti', 'Cattaneo', 'Morelli', 'Amato', 'Silvestri',
    'Mazza', 'Testa', 'Grassi', 'Pellegrino', 'Carbone', 'Giuliani', 'Benedetti', 'Barone',
    'Rossetti', 'Caputo', 'Montanari', 'Guerra', 'Palmieri', 'Bernardi', 'Martino', 'Fiore',
    'De Rosa', 'Ferretti', 'Bellini', 'Basile', 'Riva', 'Donati', 'Piras', 'Vitali',
    'Battaglia', 'Sartori', 'Neri', 'Costantini', 'Milani', 'Pagano', 'Ruggiero', 'Sorrentino',
    "D'Amico", 'Orlando', 'Negri', 'Fumagalli', 'Brambilla', 'Zanetti', 'Ruggeri', 'Bassi',
    'Fadda', 'Cirillo', 'Valente', 'Marras', 'Tedesco', 'Bonetti', 'Vacca', 'Ricciardi',
];

export const nomiComuni = {
    M: [
        'Marco', 'Giuseppe', 'Giovanni', 'Antonio', 'Mario', 'Luigi', 'Francesco', 'Andrea',
        'Alessandro', 'Luca', 'Paolo', 'Stefano', 'Roberto', 'Davide', 'Matteo', 'Lorenzo',
        'Simone', 'Fabio', 'Massimo', 'Riccardo', 'Daniele', 'Salvatore', 'Vincenzo', 'Michele',
        'Claudio', 'Franco', 'Giorgio', 'Alberto', 'Carlo', 'Sergio', 'Bruno', 'Enrico',
        'Federico', 'Emanuele', 'Gabriele', 'Tommaso', 'Pietro', 'Nicola', 'Filippo', 'Leonardo',
        'Edoardo', 'Mattia', 'Diego', 'Fabrizio', 'Maurizio', 'Raffaele', 'Domenico', 'Angelo',
        'Gianluca', 'Cristian', 'Samuele', 'Valerio', 'Emilio', 'Ivan', 'Elia', 'Ugo',
    ],
    F: [
        'Maria', 'Anna', 'Giulia', 'Francesca', 'Sara', 'Laura', 'Chiara', 'Valentina',
        'Elena', 'Alessandra', 'Federica', 'Silvia', 'Martina', 'Paola', 'Roberta', 'Giorgia',
        'Sofia', 'Aurora', 'Alice', 'Ginevra', 'Emma', 'Beatrice', 'Elisa', 'Simona',
        'Cristina', 'Monica', 'Barbara', 'Daniela', 'Claudia', 'Rosa', 'Lucia', 'Angela',
        'Teresa', 'Giovanna', 'Carla', 'Marta', 'Ilaria', 'Serena', 'Valeria', 'Veronica',
        'Irene', 'Noemi', 'Greta', 'Camilla', 'Rebecca', 'Arianna', 'Viola', 'Matilde',
        'Benedetta', 'Caterina', 'Ludovica', 'Nicole', 'Eleonora', 'Erika', 'Ida', 'Ada',
    ],
};
