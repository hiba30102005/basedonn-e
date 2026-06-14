-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 14, 2026 at 08:32 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `roombook`
--

-- --------------------------------------------------------

--
-- Table structure for table `employes`
--

CREATE TABLE `employes` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `departement` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `employes`
--

INSERT INTO `employes` (`id`, `nom`, `email`, `departement`) VALUES
(1, 'Karim Bennani', 'k.bennani@roombook.ma', 'Informatique'),
(2, 'Sanaa Idrissi', 's.idrissi@roombook.ma', 'Ressources Humaines'),
(3, 'Youssef Chraibi', 'y.chraibi@roombook.ma', 'Marketing'),
(4, 'Nadia Elfassi', 'n.elfassi@roombook.ma', 'Finance'),
(5, 'Omar Tazi', 'o.tazi@roombook.ma', 'Développement');

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

CREATE TABLE `reservations` (
  `id` int(11) NOT NULL,
  `salle_id` int(11) NOT NULL,
  `employe_id` int(11) NOT NULL,
  `date_reservation` date NOT NULL,
  `heure_debut` time NOT NULL,
  `heure_fin` time NOT NULL,
  `titre` varchar(200) NOT NULL,
  `statut` enum('en_attente','confirmee','annulee') DEFAULT 'en_attente'
) ;

--
-- Dumping data for table `reservations`
--

INSERT INTO `reservations` (`id`, `salle_id`, `employe_id`, `date_reservation`, `heure_debut`, `heure_fin`, `titre`, `statut`) VALUES
(1, 1, 1, '2026-06-13', '09:00:00', '10:30:00', 'Lancement campagne Q3', 'confirmee'),
(2, 2, 2, '2026-06-13', '10:00:00', '11:00:00', 'Code review sprint 4', 'confirmee'),
(3, 3, 3, '2026-06-13', '14:00:00', '15:00:00', 'Entretien candidat', 'en_attente'),
(4, 1, 4, '2026-06-14', '09:00:00', '10:00:00', 'Clôture budgétaire', 'confirmee'),
(5, 2, 5, '2026-06-14', '11:00:00', '12:30:00', 'Démo client', 'confirmee'),
(6, 1, 3, '2026-06-15', '14:00:00', '16:00:00', 'Ajustements Design', 'en_attente');

-- --------------------------------------------------------

--
-- Table structure for table `salles`
--

CREATE TABLE `salles` (
  `id` int(11) NOT NULL,
  `nom` varchar(50) NOT NULL,
  `capacite` int(11) NOT NULL CHECK (`capacite` > 0),
  `equipements` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `salles`
--

INSERT INTO `salles` (`id`, `nom`, `capacite`, `equipements`) VALUES
(1, 'Salle Atlas', 10, 'Projecteur, Tableau blanc, Climatisation'),
(2, 'Salle Majorelle', 6, 'Écran TV, Visioconférence, Wi-Fi'),
(3, 'Auditorium', 45, 'Sonorisation complète, Micro, Vidéoprojecteur 4K'),
(4, 'Box Focus 1', 2, 'Écran d\'appoint, Isolation phonique');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `employes`
--
ALTER TABLE `employes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `reservations`
--
ALTER TABLE `reservations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `salle_id` (`salle_id`),
  ADD KEY `employe_id` (`employe_id`);

--
-- Indexes for table `salles`
--
ALTER TABLE `salles`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `employes`
--
ALTER TABLE `employes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `reservations`
--
ALTER TABLE `reservations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `salles`
--
ALTER TABLE `salles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `reservations`
--
ALTER TABLE `reservations`
  ADD CONSTRAINT `reservations_ibfk_1` FOREIGN KEY (`salle_id`) REFERENCES `salles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reservations_ibfk_2` FOREIGN KEY (`employe_id`) REFERENCES `employes` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
