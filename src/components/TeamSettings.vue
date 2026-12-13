<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useDisplay } from "vuetify";
import { useOrganization } from "../composables/useOrganization";
import { userProfile } from "../composables/useAuth.js";
import { getPlanTier, getMaxInvitedMembers } from "../utils/planLimits";

const { mobile } = useDisplay();

const router = useRouter();
const {
  teamMembers,
  invitations,
  loading: orgLoading,
  error: orgError,
  inviteMember,
  revokeMember,
  updateMember,
  deleteInvitation,
} = useOrganization();

const inviteEmail = ref("");
const inviteLoading = ref(false);
const inviteSuccess = ref("");
const inviteErr = ref("");

const isOwner = computed(() => {
  return userProfile.value?.role === "owner";
});

const planTier = computed(() => getPlanTier(userProfile.value));
const maxInvitedSeats = computed(() => getMaxInvitedMembers(userProfile.value));

const nonOwnerMembers = computed(() => {
  return teamMembers.value.filter(m => m.role !== 'owner');
});

const pendingInvites = computed(() => {
  return invitations.value.filter(i => i.status === 'pending');
});

const invitedSeatsUsed = computed(() => {
  return nonOwnerMembers.value.length + pendingInvites.value.length;
});

const totalSeatsUsed = computed(() => {
  return 1 + invitedSeatsUsed.value; // Owner + active/pending members
});

const isSeatLimitReached = computed(() => {
  if (!Number.isFinite(maxInvitedSeats.value)) return false;
  return invitedSeatsUsed.value >= maxInvitedSeats.value;
});

const seatChipLabel = computed(() => {
  if (planTier.value === 'team') return 'Unlimited Crew Seats (Team Plan)';
  if (planTier.value === 'pro') return `${totalSeatsUsed.value} of 2 Seats Used (Pro Plan)`;
  return '1 of 1 Seat Used (Free — Owner Only)';
});

const seatChipColor = computed(() => {
  if (planTier.value === 'team') return 'primary';
  if (isSeatLimitReached.value) return 'amber-darken-2';
  return 'teal';
});

const invitePlaceholder = computed(() => {
  if (!isSeatLimitReached.value) return 'crewmember@example.com';
  return planTier.value === 'pro'
    ? 'Upgrade to Team ($29/mo) for unlimited crew seats'
    : 'Upgrade to Pro (2 seats) or Team (unlimited seats)';
});

const handleInvite = async () => {
  if (!inviteEmail.value) return;
  inviteLoading.value = true;
  inviteSuccess.value = "";
  inviteErr.value = "";

  try {
    await inviteMember(inviteEmail.value);
    inviteSuccess.value = `Invitation successfully sent to ${inviteEmail.value}!`;
    inviteEmail.value = "";
    setTimeout(() => {
      inviteSuccess.value = "";
    }, 5000);
  } catch (err) {
    inviteErr.value = err.message || "Failed to send invitation.";
  } finally {
    inviteLoading.value = false;
  }
};

const handleRevoke = async (uid, name) => {
  if (
    !confirm(
      `Are you sure you want to remove ${name || "this member"} from your organization?`,
    )
  )
    return;

  try {
    await revokeMember(uid);
  } catch (err) {
    alert(`Failed to remove member: ${err.message}`);
  }
};

const showEditModal = ref(false);
const editingMemberId = ref(null);
const editName = ref("");
const editEmail = ref("");
const editLoading = ref(false);
const editError = ref("");

const openEditModal = (member) => {
  editingMemberId.value = member.id;
  editName.value = member.name || "";
  editEmail.value = member.email || "";
  editError.value = "";
  showEditModal.value = true;
};

const handleUpdateMember = async () => {
  if (!editName.value.trim() || !editEmail.value.trim()) {
    editError.value = "Name and email are required.";
    return;
  }
  
  editLoading.value = true;
  editError.value = "";
  
  try {
    await updateMember(editingMemberId.value, editName.value, editEmail.value);
    showEditModal.value = false;
    editingMemberId.value = null;
  } catch (err) {
    editError.value = err.message || "Failed to update member.";
  } finally {
    editLoading.value = false;
  }
};

const handleDeleteInvitation = async (invite) => {
  if (
    !confirm(
      `Are you sure you want to cancel the invitation to ${invite.email}?`
    )
  )
    return;

  try {
    await deleteInvitation(invite.id);
    inviteSuccess.value = `Invitation to ${invite.email} was successfully cancelled.`;
    setTimeout(() => {
      inviteSuccess.value = "";
    }, 5000);
  } catch (err) {
    inviteErr.value = err.message || "Failed to cancel invitation.";
    setTimeout(() => {
      inviteErr.value = "";
    }, 5000);
  }
};
</script>

<template>
  <div class="settings-container">
    <div v-if="!isOwner" class="settings-card access-denied">
      <header class="d-flex justify-space-between align-center mb-6 flex-wrap ga-4">
        <h1 class="text-h5 text-sm-h4 font-weight-bold mb-0 text-white">Access Denied</h1>
        <div class="d-flex align-center w-100 w-sm-auto ga-3 flex-sm-row flex-column">
          <v-btn
            @click="router.push({ name: 'Dashboard' })"
            class="back-btn elevation-2 w-100 w-sm-auto"
            color="white"
            variant="flat"
            :size="mobile ? 'default' : 'large'"
          >
            &larr; Back to Dashboard
          </v-btn>
        </div>
      </header>
      <p class="text-subtitle-1 mb-6">
        You must be the organization owner to view and manage team seats.
      </p>
    </div>

    <div v-else class="settings-card">
      <header class="d-flex justify-space-between align-center mb-6 flex-wrap ga-4">
        <h1 class="text-h5 text-sm-h4 font-weight-bold mb-0 text-white">Team Management</h1>
        <div class="d-flex align-center w-100 w-sm-auto ga-3 flex-sm-row flex-column">
          <v-btn
            @click="router.push({ name: 'Dashboard' })"
            class="back-btn elevation-2 w-100 w-sm-auto"
            color="white"
            variant="flat"
            :size="mobile ? 'default' : 'large'"
          >
            &larr; Back to Dashboard
          </v-btn>
        </div>
      </header>
      
      <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-2">
        <p class="text-subtitle-1 mb-0">
          Invite team members to log project hours and scan receipts, and manage active seats.
        </p>
        <v-chip 
          :color="seatChipColor" 
          variant="tonal" 
          class="font-weight-bold"
        >
          <v-icon start :icon="planTier === 'team' ? 'mdi-crown' : 'mdi-account-group'"></v-icon>
          {{ seatChipLabel }}
        </v-chip>
      </div>

      <!-- Free / Pro Plan Seat Limit Notice -->
      <div v-if="isSeatLimitReached" class="promo-banner mb-6">
        <v-icon color="amber" class="mr-2">mdi-shield-alert-outline</v-icon>
        <div>
          <h4 v-if="planTier === 'free'">Free Plan Includes 1 Seat (Owner Only)</h4>
          <h4 v-else>Pro Plan Seat Limit Reached (2/2 Seats Used)</h4>
          <p v-if="planTier === 'free'">
            Upgrade to <strong>Pro ($12/mo)</strong> to add a helper or bookkeeper (2 seats), or choose <strong>Team ($29/mo)</strong> for unlimited crew seats and our lowest 0.20% fee.
          </p>
          <p v-else>
            Your Pro Plan includes up to 2 seats (you + 1 member). Upgrade to <strong>Team ($29/mo)</strong> for unlimited crew seats and our lowest 0.20% platform fee.
          </p>
          <v-btn
            @click="router.push({ name: 'Pricing' })"
            class="upgrade-btn mt-2 font-weight-bold"
            color="indigo-darken-1"
            size="small"
          >
            {{ planTier === 'pro' ? 'Upgrade to Team ($29/mo)' : 'View Pro & Team Plans' }}
          </v-btn>
        </div>
      </div>

      <!-- Invite Member Form -->
      <div class="team-section invite-section">
        <h3>Invite a New Member</h3>
        <p class="section-desc">
          Invited users will receive access to log hours and expenses for your
          projects. They will not see invoicing or financial summaries.
        </p>

        <form @submit.prevent="handleInvite" class="invite-form mt-4">
          <div class="invite-input-group">
            <v-text-field
              v-model="inviteEmail"
              label="Member Email Address"
              type="email"
              required
              :disabled="isSeatLimitReached"
              density="comfortable"
              variant="outlined"
              class="invite-input"
              prepend-inner-icon="mdi-email-outline"
              :placeholder="invitePlaceholder"
            ></v-text-field>
            <v-btn
              type="submit"
              color="indigo-darken-3"
              :loading="inviteLoading"
              :disabled="isSeatLimitReached"
              class="invite-btn"
              height="48"
            >
              Send Invitation
            </v-btn>
          </div>
        </form>
        <div v-if="inviteSuccess" class="success-notification mt-2">
          {{ inviteSuccess }}
        </div>
        <div v-if="inviteErr" class="error-notification mt-2">
          {{ inviteErr }}
        </div>
      </div>

      <!-- Active Team Members -->
      <div class="team-section mt-6">
        <h3>Active Team Members</h3>
        <div v-if="orgLoading" class="text-center py-4">
          <v-progress-circular indeterminate></v-progress-circular>
        </div>
        <div v-else-if="teamMembers.length === 0" class="empty-state py-4">
          <p>No active team members. Invite someone above!</p>
        </div>
        <div v-else class="table-responsive">
          <table class="team-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="member in teamMembers" :key="member.uid">
                <td>
                  <div class="member-name">
                    <v-avatar color="indigo-darken-4" size="32" class="mr-2">
                      <span class="text-caption font-weight-bold">{{
                        member.name ? member.name.charAt(0).toUpperCase() : "U"
                      }}</span>
                    </v-avatar>
                    <span>{{ member.name || "Pending User" }}</span>
                  </div>
                </td>
                <td>{{ member.email }}</td>
                <td>
                  <span class="role-badge" :class="member.role">
                    {{ member.role === "owner" ? "Owner" : "Member" }}
                  </span>
                </td>
                <td>
                  <v-btn
                    v-if="member.role !== 'owner'"
                    @click="openEditModal(member)"
                    color="indigo-lighten-2"
                    variant="text"
                    size="small"
                    prepend-icon="mdi-pencil-outline"
                    class="mr-2"
                  >
                    Edit
                  </v-btn>
                  <v-btn
                    v-if="member.role !== 'owner'"
                    @click="handleRevoke(member.uid, member.name)"
                    color="red-darken-4"
                    variant="text"
                    size="small"
                    prepend-icon="mdi-account-remove-outline"
                  >
                    Remove Member
                  </v-btn>
                  <span v-else class="text-grey text-caption font-italic"
                    >Organization Creator</span
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pending Invitations -->
      <div v-if="invitations.length > 0" class="team-section mt-6">
        <h3>Pending Invitations</h3>
        <div class="table-responsive">
          <table class="team-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Status</th>
                <th>Invited Date</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="invite in invitations" :key="invite.id">
                <td>{{ invite.email }}</td>
                <td>
                  <span class="role-badge" :class="invite.status">
                    {{
                      invite.status.charAt(0).toUpperCase() +
                      invite.status.slice(1)
                    }}
                  </span>
                </td>
                <td>
                  {{
                    invite.createdAt
                      ? invite.createdAt.toLocaleDateString()
                      : "N/A"
                  }}
                </td>
                <td style="text-align: right;">
                  <v-btn
                    @click="handleDeleteInvitation(invite)"
                    color="red-darken-4"
                    variant="text"
                    size="small"
                    prepend-icon="mdi-delete-outline"
                  >
                    Cancel Invite
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <!-- Edit Member Dialog -->
      <v-dialog v-model="showEditModal" max-width="500px">
        <v-card class="edit-dialog-card">
          <v-card-title class="d-flex justify-space-between align-center px-6 pt-6">
            <span class="text-h5 font-weight-bold text-white">Edit Member Details</span>
            <v-btn icon="mdi-close" variant="text" @click="showEditModal = false" color="white"></v-btn>
          </v-card-title>
          
          <v-card-text class="px-6 py-4">
            <v-alert v-if="editError" type="error" variant="outlined" class="mb-4">{{ editError }}</v-alert>
            
            <v-text-field
              v-model="editName"
              label="Full Name"
              type="text"
              required
              density="comfortable"
              variant="outlined"
              class="mb-3"
            ></v-text-field>
            
            <v-text-field
              v-model="editEmail"
              label="Email Address"
              type="email"
              required
              density="comfortable"
              variant="outlined"
            ></v-text-field>
          </v-card-text>
          
          <v-card-actions class="px-6 pb-6 pt-2 d-flex flex-sm-row flex-column ga-2">
            <v-spacer class="d-none d-sm-block"></v-spacer>
            <v-btn
              color="indigo-darken-3"
              variant="flat"
              :loading="editLoading"
              @click="handleUpdateMember"
              class="w-100 w-sm-auto order-sm-2 ml-0"
            >Save Changes</v-btn>
            <v-btn variant="text" @click="showEditModal = false" color="white" class="w-100 w-sm-auto order-sm-1">Cancel</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
  </div>
</template>

<style scoped>
.settings-container {
  padding: 1rem;
  background-color: #111d2f;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  color: #f1f5f9;
}
.settings-card {
  width: 100%;
  max-width: 800px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px);
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  padding: 2.5rem;
  color: #f1f5f9;
}
.access-denied {
  border-color: rgba(239, 68, 68, 0.3);
}
.back-btn {
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #f1f5f9 !important;
}
.team-section {
  background: rgba(255, 255, 255, 0.01);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 1.5rem;
}
.team-section h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #fff;
  margin-bottom: 0.5rem;
}
.section-desc {
  color: #94a3b8;
  font-size: 0.9rem;
}
.invite-form {
  max-width: 600px;
}
.invite-input-group {
  display: flex;
  gap: 1rem;
  align-items: center;
}
.invite-input {
  flex-grow: 1;
}
.invite-btn {
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0;
  padding: 0 1.5rem;
  border-radius: 8px;
}
.promo-banner {
  display: flex;
  background: rgba(99, 102, 241, 0.05);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}
.promo-banner h4 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
}
.promo-banner p {
  color: #94a3b8;
  font-size: 0.9rem;
  margin-top: 0.25rem;
}
.upgrade-btn {
  text-transform: none;
  font-weight: 600;
}
.table-responsive {
  width: 100%;
  overflow-x: auto;
  margin-top: 1rem;
}
.team-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
.team-table th,
.team-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
}
.team-table tbody tr:hover {
  background: rgba(255, 255, 255, 0.02);
}
.team-table th {
  font-weight: 600;
  color: #94a3b8;
  font-size: 0.85rem;
  text-transform: uppercase;
}
.member-name {
  display: flex;
  align-items: center;
}
.role-badge {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
}
.role-badge.owner {
  color: #818cf8;
  background: rgba(129, 140, 248, 0.1);
}
.role-badge.member {
  color: #34d399;
  background: rgba(52, 211, 153, 0.1);
}
.role-badge.pending {
  color: #fbbf24;
  background: rgba(251, 191, 36, 0.1);
}
.role-badge.accepted {
  color: #60a5fa;
  background: rgba(96, 165, 250, 0.1);
}
.success-notification {
  color: #34d399;
  background: rgba(52, 211, 153, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: 1px solid rgba(52, 211, 153, 0.2);
  font-size: 0.9rem;
}
.error-notification {
  color: #f87171;
  background: rgba(248, 113, 113, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: 1px solid rgba(248, 113, 113, 0.2);
  font-size: 0.9rem;
}
.empty-state {
  text-align: center;
  color: #94a3b8;
  font-style: italic;
  font-size: 0.95rem;
}

@media (max-width: 768px) {
  .settings-card {
    padding: 1.5rem;
  }
  .invite-input-group {
    flex-direction: column;
    align-items: stretch;
  }
  .invite-btn {
    width: 100%;
  }
}

.edit-dialog-card {
  background: #111d2f !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 12px !important;
  color: #f1f5f9 !important;
  backdrop-filter: blur(16px);
}
</style>
