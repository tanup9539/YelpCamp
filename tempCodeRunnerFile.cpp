#include <iostream>
#include <vector>
#include <cmath>
using namespace std;

//system reliability
double systemReliability(vector<int> copies, vector<double> rel) {
    double sysRel = 1.0;
    for (int i = 0; i < copies.size(); i++) {
        double deviceRel = 1 - pow((1 - rel[i]), copies[i]);
        sysRel *= deviceRel;
    }
    return sysRel;
}

int main() {
    int n, maxCopies;
    double budget;

    cout << "Enter number of devices: ";
    cin >> n;

    vector<double> cost(n), rel(n);
    vector<int> copies(n, 1); 

    cout << "Enter cost of devices:\n";
    for (int i = 0; i < n; i++) cin >> cost[i];

    cout << "Enter reliability of devices:\n";
    for (int i = 0; i < n; i++) cin >> rel[i];

    cout << "Enter max budget: ";
    cin >> budget;

    cout << "Enter max copies allowed per device: ";
    cin >> maxCopies;

    double usedBudget = 0;
    for (int i = 0; i < n; i++) {
        usedBudget += cost[i];
    }

    double initialRel = systemReliability(copies, rel);

    // Greedy allocation
    while (true) {
        int bestDevice = -1;
        double bestGain = 0;

        for (int i = 0; i < n; i++) {
            if (copies[i] >= maxCopies) continue;
            if (usedBudget + cost[i] > budget) continue;

            double currentRel = systemReliability(copies, rel);

            copies[i]++;
            double newRel = systemReliability(copies, rel);

            copies[i]--;

            double gain = (newRel - currentRel) / cost[i];

            if (gain > bestGain) {
                bestGain = gain;
                bestDevice = i;
            }
        }

        if (bestDevice == -1) break;

        copies[bestDevice]++;
        usedBudget += cost[bestDevice];
    }

    double finalRel = systemReliability(copies, rel);

    cout << "\nInitial System Reliability: " << initialRel << endl;
    cout << "Final System Reliability: " << finalRel << endl;

    cout << "Copies of each device:\n";
    for (int i = 0; i < n; i++) {
        cout << "Device " << i + 1 << ": " << copies[i] << endl;
    }

    return 0;
}