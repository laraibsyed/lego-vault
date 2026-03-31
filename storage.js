/**
 * LEGO Vault: Laraib Edition - Storage Engine
 * Handles LocalStorage sync and data export functionality.
 */

const STORAGE_KEY = 'lego_vault_data';

const DefaultData = {
    collection: [
        {
            id: 1,
            name: "Oracle Red Bull Racing RB20",
            theme: "Speed Champions",
            status: "Built",
            rating: 4,
            dateAdded: Date.now(),
            imageUrl: "https://api.lego.me/medias/-original-77243-1.jpg-convert-1920x1280?context=bWFzdGVyfGF6dXJlaW1hZ2VzfDIzMDA1MHxpbWFnZS9qcGVnfGFESmxMMmd4WVM4eE1qVXpPVEF3TlRRek5Ua3pOQzh2YjNKcFoybHVZV3d2TnpjeU5ETmZNUzVxY0dkZlkyOXVkbVZ5ZEMweE9USXdlREV5T0RBfDRhMGNjN2I2YWYwNWZjZDZmM2JjODllMTYzNzcxNTgyMzYxMzZmNGQzMTYyYTk4ZmNmNDk4MTdhNTliZDQxY2Y",
            price: 119
        },
        {
            id: 2,
            name: "Infinity Gauntlet",
            theme: "Marvel",
            status: "Displayed",
            rating: 5,
            dateAdded: Date.now(),
            imageUrl: "https://api.lego.me/medias/-original-76191-1.jpg-convert-1920x1280?context=bWFzdGVyfGF6dXJlaW1hZ2VzfDExNzIzOHxpbWFnZS9qcGVnfGFERTFMMmczWVM4NU1qTTNOVEF3T1RVeU5qQTJMeTl2Y21sbmFXNWhiQzgzTmpFNU1WOHhMbXB3WjE5amIyNTJaWEowTFRFNU1qQjRNVEk0TUF8NDJkNDJhNGQzNjlkNDJkMGJmOWVmMDEyZTBhNjllZTRlNGY3YmRhMDI5MTc1MWE4YTdmMmZmNDI2ZmIwMTJmZA",
            price: 359
        },
        {
            id: 3,
            name: "Flower Bouquet",
            theme: "Icons",
            status: "Displayed",
            rating: 5,
            dateAdded: Date.now(),
            imageUrl: "https://api.lego.me/medias/-original-10280-1.jpg-convert-1920x1280?context=bWFzdGVyfGF6dXJlaW1hZ2VzfDU3MTcyMXxpbWFnZS9qcGVnfGFEZGtMMmhrWVM4NU1EYzVOall3T1RNM01qUTJMeTl2Y21sbmFXNWhiQzh4TURJNE1GOHhMbXB3WjE5amIyNTJaWEowTFRFNU1qQjRNVEk0TUF8YjQyOTAzZDM0NmE2NTkwMTZmZGI5NTNlY2IzNTI3ODY5Nzc1Yjk3OGQ0N2VjNzRmMmEwZTk4OTY2MDZhOWY2MQ",
            price: 259
        }
    ],
    wishlist: [
        {
            id: 4,
            name: "Avengers Tower",
            theme: "Marvel",
            priority: "Medium",
            price: 2559,
            reason: "IT LOOKS SO GOOD WDYM?",
            dateAdded: Date.now(),
            imageUrl: "https://api.lego.me/medias/-original-76269-1.jpg-convert-1920x1280?context=bWFzdGVyfGF6dXJlaW1hZ2VzfDE2OTI3N3xpbWFnZS9qcGVnfGFHTXdMMmhrTVM4eE1Ea3lPVEEwTmprM09EVTVNQzh2YjNKcFoybHVZV3d2TnpZeU5qbGZNUzVxY0dkZlkyOXVkbVZ5ZEMweE9USXdlREV5T0RBfDJmNDQ3MDk0NjVmNmE4Yjk3MTM5ZDkxOTk0ZGY4OTUwZmQ3OGY0ZTM3OWI3NjllNmE0NDhkNzJhNjhjY2Y0ZmY"
        },
        {
            id: 5,
            name: "Vincent van Gogh - The Starry Night",
            theme: "Ideas",
            priority: "High",
            price: 889,
            reason: "ITS SO AESTHETIC I WANT TO PUT IT ON MY WALL SO I CAN SERVE AESTHETIC GIRL CORE",
            dateAdded: Date.now(),
            imageUrl: "https://api.lego.me/medias/-original-21333-1.jpg-convert-1920x1280?context=bWFzdGVyfGF6dXJlaW1hZ2VzfDI4NDg3NHxpbWFnZS9qcGVnfGFEYzVMMmczWVM4NU5qTXlOVEk1TmpjNE16WTJMeTl2Y21sbmFXNWhiQzh5TVRNek0xOHhMbXB3WjE5amIyNTJaWEowTFRFNU1qQjRNVEk0TUF8NDg5NzEyNWU4MWJiYzk4MjAxZjc2OTVkYTlkNzM5NmM0NGJlNTZiMWFmMDdmZDEyYmY2YTFkNzkxYmI5ZTRiYg"
        }
    ],
    settings: {
        groqKey: '',
        persona: 'Gen-Z Fanatic',
        theme: 'dark'
    }
};

const Storage = {
    load() {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) {
            this.save(DefaultData);
            return DefaultData;
        }
        return JSON.parse(data);
    },

    save(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },

    // --------------------------------------------------------------------------
    // Export functionality
    // --------------------------------------------------------------------------
    exportJSON() {
        const data = this.load();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lego-vault-laraib-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },

    exportCSV() {
        const data = this.load();
        let csvContent = "Type,Name,Theme/Priority,Status/Price,Rating/Reason\n";

        data.collection.forEach(item => {
            csvContent += `Collection,"${item.name}","${item.theme}",${item.status},${item.rating}\n`;
        });

        data.wishlist.forEach(item => {
            csvContent += `Wishlist,"${item.name}","${item.priority}",${item.price},"${item.reason}"\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lego-vault-laraib-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
};

window.Storage = Storage;
