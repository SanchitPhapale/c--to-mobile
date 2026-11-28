
#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <limits>
#include <cstdlib>
using namespace std;

struct Portfolio
{
    string name = "Your Name";
    string role = "Developer";
    string location = "India";
    string email = "your@email.com";
    string phone = "";
    string about = "Welcome to my professional portfolio.";
    string skills = "C++, HTML, CSS, JavaScript";
    string education = "Add your education details";
    string projects = "My First Project - Project description";
    string github = "";
    string linkedin = "";
};

const string FILE_NAME = "portfolio.txt";

string clean(string value) {
    for (char &c : value) {
        if (c == '\n' || c == '\r')
            c = ' ';
    }
    return value;
}

void loadPortfolio(Portfolio &p)
{
    ifstream file(FILE_NAME);

    if (!file.is_open())
        return;

    getline(file, p.name);
    getline(file, p.role);
    getline(file, p.location);
    getline(file, p.email);
    getline(file, p.phone);
    getline(file, p.about);
    getline(file, p.skills);
    getline(file, p.education);
    getline(file, p.projects);
    getline(file, p.github);
    getline(file, p.linkedin);

    file.close();
}

void savePortfolio(const Portfolio &p)
{
    ofstream file(FILE_NAME);

    if (!file.is_open())
    {
        cout << "\nERROR: Cannot save portfolio.txt\n";
        return;
    }

    file << clean(p.name) << "\n";
    file << clean(p.role) << "\n";
    file << clean(p.location) << "\n";
    file << clean(p.email) << "\n";
    file << clean(p.phone) << "\n";
    file << clean(p.about) << "\n";
    file << clean(p.skills) << "\n";
    file << clean(p.education) << "\n";
    file << clean(p.projects) << "\n";
    file << clean(p.github) << "\n";
    file << clean(p.linkedin) << "\n";

    file.close();

    cout << "\n[SUCCESS] Portfolio saved successfully!\n";
    cout << "[LIVE] Your website will update automatically.\n";
}

string getInput(const string &label, const string &current)
{
    string value;

    cout << label << "\n";
    cout << "Current: " << current << "\n";
    cout << "New value (press Enter to keep current): ";

    getline(cin, value);

    if (value.empty())
        return current;

    return clean(value);
}

void showPortfolio(const Portfolio &p)
{
    cout << "\n========================================\n";
    cout << "          CURRENT PORTFOLIO             \n";
    cout << "========================================\n";

    cout << "Name       : " << p.name << "\n";
    cout << "Role       : " << p.role << "\n";
    cout << "Location   : " << p.location << "\n";
    cout << "Email      : " << p.email << "\n";
    cout << "Phone      : " << p.phone << "\n";
    cout << "About      : " << p.about << "\n";
    cout << "Skills     : " << p.skills << "\n";
    cout << "Education  : " << p.education << "\n";
    cout << "Projects   : " << p.projects << "\n";
    cout << "GitHub     : " << p.github << "\n";
    cout << "LinkedIn   : " << p.linkedin << "\n";

    cout << "========================================\n";
}

int main()
{
    Portfolio p;
    loadPortfolio(p);

    string choice;

    cout << "\n";
    cout << "============================================\n";
    cout << "       SANCHITBUILDS PORTFOLIO MANAGER      \n";
    cout << "============================================\n";
    cout << "  Manage your live portfolio using C++      \n";
    cout << "============================================\n";

    while (true)
    {
        cout << "\n";
        cout << "--------------- MAIN MENU -----------------\n";
        cout << "1. Update Personal Information\n";
        cout << "2. Update About Me\n";
        cout << "3. Update Skills\n";
        cout << "4. Update Education\n";
        cout << "5. Update Projects\n";
        cout << "6. Update Contact Information\n";
        cout << "7. Update Social Links\n";
        cout << "8. View Current Portfolio\n";
        cout << "9. Save Portfolio\n";
        cout << "0. Exit\n";
        cout << "--------------------------------------------\n";
        cout << "Enter your choice: ";

        getline(cin, choice);

        if (choice == "1")
        {
            cout << "\n--- PERSONAL INFORMATION ---\n";
            p.name = getInput("Your name:", p.name);
            p.role = getInput("Professional title:", p.role);
            p.location = getInput("Location:", p.location);
            savePortfolio(p);
        }
        else if (choice == "2")
        {
            cout << "\n--- ABOUT ME ---\n";
            p.about = getInput("Write your introduction:", p.about);
            savePortfolio(p);
        }
        else if (choice == "3")
        {
            cout << "\n--- SKILLS ---\n";
            cout << "Separate skills with commas.\n";
            p.skills = getInput("Your skills:", p.skills);
            savePortfolio(p);
        }
        else if (choice == "4")
        {
            cout << "\n--- EDUCATION ---\n";
            p.education = getInput("Education details:", p.education);
            savePortfolio(p);
        }
        else if (choice == "5")
        {
            cout << "\n--- PROJECTS ---\n";
            cout << "Separate projects using | symbol.\n";
            cout << "Example: Project One - Description | Project Two - Description\n";
            p.projects = getInput("Your projects:", p.projects);
            savePortfolio(p);
        }
        else if (choice == "6")
        {
            cout << "\n--- CONTACT INFORMATION ---\n";
            p.email = getInput("Email:", p.email);
            p.phone = getInput("Phone:", p.phone);
            savePortfolio(p);
        }
        else if (choice == "7")
        {
            cout << "\n--- SOCIAL LINKS ---\n";
            p.github = getInput("GitHub URL:", p.github);
            p.linkedin = getInput("LinkedIn URL:", p.linkedin);
            savePortfolio(p);
        }
        else if (choice == "8")
        {
            showPortfolio(p);
        }
        else if (choice == "9")
        {
            savePortfolio(p);
        }
        else if (choice == "0")
        {
            savePortfolio(p);
            cout << "\nThank you for using SanchitBuilds!\n";
            break;
        }
        else
        {
            cout << "\nInvalid choice. Please try again.\n";
        }
    }

    return 0;
}
