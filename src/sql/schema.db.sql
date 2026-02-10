-- --------------------------------------------------
-- Script complet de création des tables MySQL
-- Toutes les tables sont créées dans le bon ordre
-- --------------------------------------------------

-- --------------------------------------------------
-- Table `user`
-- --------------------------------------------------
CREATE TABLE `user` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `emailVerified` TINYINT(1) DEFAULT 0,
  `image` VARCHAR(255),
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TPays`
-- --------------------------------------------------
CREATE TABLE `TPays` (
  `PaysId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `code` VARCHAR(5) NOT NULL UNIQUE,
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `flag` VARCHAR(500) DEFAULT '',
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`PaysId`),
  CONSTRAINT `fk_tpays_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TDevises`
-- --------------------------------------------------
CREATE TABLE `TDevises` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `code` VARCHAR(5) NOT NULL UNIQUE,
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `decimal` INT DEFAULT 2,
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tdevises_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `Hscode`
-- --------------------------------------------------
CREATE TABLE `Hscode` (
  `HscodeId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `libelle` VARCHAR(200) DEFAULT '-',
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`HscodeId`),
  CONSTRAINT `fk_hscode_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TRegimeDouanier`
-- --------------------------------------------------
CREATE TABLE `TRegimeDouanier` (
  `RegimeId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `code` VARCHAR(10) NOT NULL UNIQUE,
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`RegimeId`),
  CONSTRAINT `fk_regimedouanier_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `Client`
-- --------------------------------------------------
CREATE TABLE `Client` (
  `ClientId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `nom` VARCHAR(255) NOT NULL,
  `pays` VARCHAR(255),
  `adresse` VARCHAR(255),
  `telephone` VARCHAR(50),
  `email` VARCHAR(255),
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ClientId`),
  CONSTRAINT `fk_client_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `OrderTransit`
-- --------------------------------------------------
CREATE TABLE `OrderTransit` (
  `OrderTransitId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `ClientId` CHAR(36) NOT NULL,
  `TypeDossierId` CHAR(36),
  `orderReference` VARCHAR(100) NOT NULL UNIQUE,
  `description` VARCHAR(1000) DEFAULT '',
  `numeroOT` VARCHAR(100) NOT NULL,
  `quantiteColisOT` DECIMAL(24,6) DEFAULT 1,
  `poidsBrutOT` DECIMAL(24,6) DEFAULT 0,
  `poidsNetOT` DECIMAL(24,6) DEFAULT 0,
  `volumeOT` DECIMAL(24,6) DEFAULT 0,
  `poidsBrutPesee` DECIMAL(24,6) DEFAULT 0,
  `poidsNetPesee` DECIMAL(24,6) DEFAULT 0,
  `volumePesee` DECIMAL(24,6) DEFAULT 0,
  `observation` VARCHAR(1000),
  `statut` VARCHAR(255) DEFAULT 'En attente',
  `UserId` CHAR(36) NOT NULL,
  `DerniereEtapeId` CHAR(36),
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`OrderTransitId`),
  INDEX (`ClientId`),
  INDEX (`UserId`),
  CONSTRAINT `fk_ordertransit_client` FOREIGN KEY (`ClientId`) REFERENCES `Client`(`ClientId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_ordertransit_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TRegimeDeclaration`
-- --------------------------------------------------
CREATE TABLE `TRegimeDeclaration` (
  `RegimeDeclarationId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `RegimeDouanierId` CHAR(36) NOT NULL,
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `tauxDC` DECIMAL(24,3),
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`RegimeDeclarationId`),
  CONSTRAINT `fk_regimedeclaration_douanier` FOREIGN KEY (`RegimeDouanierId`) REFERENCES `TRegimeDouanier`(`RegimeId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_regimedeclaration_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `Colisage`
-- --------------------------------------------------
CREATE TABLE `Colisage` (
  `ColisageId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `OrderTransitId` CHAR(36) NOT NULL,
  `HscodeId` CHAR(36),
  `description` VARCHAR(1000) NOT NULL,
  `numeroCommande` VARCHAR(50),
  `nomFournisseur` VARCHAR(200),
  `numeroFacture` VARCHAR(50),
  `DeviseId` CHAR(36) NOT NULL,
  `quantite` DECIMAL(24,6) DEFAULT 1,
  `prixUnitaireFacture` DECIMAL(24,6) DEFAULT 0,
  `poidsBrut` DECIMAL(24,6) DEFAULT 0,
  `poidsNet` DECIMAL(24,6) DEFAULT 0,
  `volume` DECIMAL(24,6) DEFAULT 0,
  `PaysOrigineId` CHAR(36) NOT NULL,
  `RegimeDeclarationId` CHAR(36),
  `regroupementClient` VARCHAR(200) DEFAULT '-',
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ColisageId`),
  INDEX (`OrderTransitId`),
  INDEX (`HscodeId`),
  INDEX (`DeviseId`),
  INDEX (`PaysOrigineId`),
  INDEX (`RegimeDeclarationId`),
  INDEX (`UserId`),
  CONSTRAINT `fk_colisage_ordertransit` FOREIGN KEY (`OrderTransitId`) REFERENCES `OrderTransit`(`OrderTransitId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_colisage_hscode` FOREIGN KEY (`HscodeId`) REFERENCES `Hscode`(`HscodeId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_colisage_devise` FOREIGN KEY (`DeviseId`) REFERENCES `TDevises`(`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_colisage_paysorigine` FOREIGN KEY (`PaysOrigineId`) REFERENCES `TPays`(`PaysId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_colisage_regimedeclaration` FOREIGN KEY (`RegimeDeclarationId`) REFERENCES `TRegimeDeclaration`(`RegimeDeclarationId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_colisage_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TRegimeClient`
-- --------------------------------------------------
CREATE TABLE `TRegimeClient` (
  `RegimeDeclarationId` CHAR(36) NOT NULL,
  `ClientId` CHAR(36) NOT NULL,
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`RegimeDeclarationId`, `ClientId`),
  CONSTRAINT `fk_tregimeclient_regimedeclaration` FOREIGN KEY (`RegimeDeclarationId`) REFERENCES `TRegimeDeclaration`(`RegimeDeclarationId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_tregimeclient_client` FOREIGN KEY (`ClientId`) REFERENCES `Client`(`ClientId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_tregimeclient_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `Etape`
-- --------------------------------------------------
CREATE TABLE `Etape` (
  `EtapeId` CHAR(36) NOT NULL DEFAULT (UUID()),
  `code` VARCHAR(10) NOT NULL UNIQUE,
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `ordre` INT NOT NULL UNIQUE,
  `suiviDuree` TINYINT(1) DEFAULT 0,
  `delai` INT DEFAULT 0,
  `circuit` VARCHAR(200) DEFAULT '-',
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`EtapeId`),
  CONSTRAINT `fk_etape_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `SuiviEtape`
-- --------------------------------------------------
CREATE TABLE `SuiviEtape` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `OrderTransitId` CHAR(36) NOT NULL,
  `etapeId` CHAR(36) NOT NULL,
  `dateDebut` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `dateFin` DATETIME,
  `reference` VARCHAR(200),
  `quantite` DECIMAL(24,6) DEFAULT 0,
  `observation` VARCHAR(1000),
  `statut` VARCHAR(255) DEFAULT 'En cours',
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX (`OrderTransitId`),
  INDEX (`etapeId`),
  INDEX (`UserId`),
  CONSTRAINT `fk_suivetape_ordertransit` FOREIGN KEY (`OrderTransitId`) REFERENCES `OrderTransit`(`OrderTransitId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_suivetape_etape` FOREIGN KEY (`etapeId`) REFERENCES `Etape`(`EtapeId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_suivetape_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TNoteDetail`
-- --------------------------------------------------
CREATE TABLE `TNoteDetail` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `ColisageId` CHAR(36) NOT NULL,
  `regime` VARCHAR(2) DEFAULT '',
  `baseQuantite` DECIMAL(24,6) DEFAULT 1,
  `basePrixUnitaire` DECIMAL(24,6) DEFAULT 0,
  `basePoidsBrut` DECIMAL(24,6) DEFAULT 0,
  `basePoidsNet` DECIMAL(24,6) DEFAULT 0,
  `baseVolume` DECIMAL(24,6) DEFAULT 0,
  `UserId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tnotedetail_colisage` FOREIGN KEY (`ColisageId`) REFERENCES `Colisage`(`ColisageId`) ON UPDATE CASCADE,
  CONSTRAINT `fk_tnotedetail_user` FOREIGN KEY (`UserId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TSensTrafic`
-- --------------------------------------------------
CREATE TABLE `TSensTrafic` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tsens_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TModesTransport`
-- --------------------------------------------------
CREATE TABLE `TModesTransport` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tmodes_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TStatut`
-- --------------------------------------------------
CREATE TABLE `TStatut` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `libelle` VARCHAR(200) NOT NULL UNIQUE,
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tstatut_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TConvertion`
-- --------------------------------------------------
CREATE TABLE `TConvertion` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `date_convertion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tconvertion_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------
-- Table `TTauxEchange`
-- --------------------------------------------------
CREATE TABLE `TTauxEchange` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()),
  `taux` DECIMAL(24,6) DEFAULT 0,
  `deviceId` CHAR(36) NOT NULL,
  `conversionId` CHAR(36) NOT NULL,
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX (`deviceId`),
  INDEX (`conversionId`),
  INDEX (`userId`),
  CONSTRAINT `fk_ttaux_device` FOREIGN KEY (`deviceId`) REFERENCES `TDevises`(`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_ttaux_conversion` FOREIGN KEY (`conversionId`) REFERENCES `TConvertion`(`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_ttaux_user` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB;
