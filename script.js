document.addEventListener("DOMContentLoaded", () => {
  // --- Data Storage (Simulated Backend with localStorage) ---
  const STORAGE_KEY_MEMBERS = "gym_members"
  const STORAGE_KEY_SUBSCRIPTIONS = "gym_subscriptions"
  const STORAGE_KEY_NOTIFICATIONS = "gym_notifications"

  let members = JSON.parse(localStorage.getItem(STORAGE_KEY_MEMBERS)) || []
  let subscriptions = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBSCRIPTIONS)) || []
  let notificationLog = JSON.parse(localStorage.getItem(STORAGE_KEY_NOTIFICATIONS)) || []

  // Helper to get plan details (only for plan string, amount comes from form)
  function getPlanString(membershipPlan) {
    switch (membershipPlan) {
      case "1 Month":
        return "1 Month Plan"
      case "2 Months":
        return "2 Months Plan"
      case "Basic":
        return "Basic (3 Months)"
      case "Standard":
        return "Standard (6 Months)"
      case "Premium":
        return "Premium (1 Year)"
      default:
        return "Custom Plan"
    }
  }

  // Seed initial data if storage is empty
  if (members.length === 0) {
    members = [
      {
        id: "m1",
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "+919876543210",
        membershipPlan: "Premium",
        startDate: "2024-01-01",
        endDate: "2025-01-01",
        paymentStatus: "Paid",
        lastNotified: "2024-07-20",
      },
      {
        id: "m2",
        name: "Jane Smith",
        email: "jane.smith@example.com",
        phone: "+919988776655",
        membershipPlan: "Standard",
        startDate: "2024-03-15",
        endDate: "2024-09-15",
        paymentStatus: "Due",
        lastNotified: "2024-07-25",
      },
      {
        id: "m3",
        name: "Alice Johnson",
        email: "alice.j@example.com",
        phone: "+919123456789",
        membershipPlan: "Basic",
        startDate: "2024-06-01",
        endDate: "2024-08-01",
        paymentStatus: "Overdue",
        lastNotified: "2024-07-10",
      },
    ]
  }

  if (subscriptions.length === 0) {
    subscriptions = [
      {
        id: "s1",
        memberId: "m1",
        memberName: "John Doe",
        plan: "Premium (1 Year)",
        startDate: "2024-01-01",
        endDate: "2025-01-01",
        status: "Active",
        amount: 12000,
        paymentStatus: "Paid",
      },
      {
        id: "s2",
        memberId: "m2",
        memberName: "Jane Smith",
        plan: "Standard (6 Months)",
        startDate: "2024-03-15",
        endDate: "2024-09-15",
        status: "Active",
        amount: 5000,
        paymentStatus: "Due",
      },
      {
        id: "s3",
        memberId: "m3",
        memberName: "Alice Johnson",
        plan: "Basic (3 Months)",
        startDate: "2024-06-01",
        endDate: "2024-08-01",
        status: "Due",
        amount: 2500,
        paymentStatus: "Overdue",
      },
    ]
  }

  if (notificationLog.length === 0) {
    notificationLog = [
      {
        id: "n1",
        timestamp: "2024-07-25 10:30 AM",
        message: "Payment reminder sent to Jane Smith for Standard plan.",
        type: "Payment Reminder",
        recipient: "Jane Smith",
      },
      {
        id: "n2",
        timestamp: "2024-07-20 09:00 AM",
        message: "Subscription expiry reminder sent to John Doe for Premium plan.",
        type: "Subscription Expiry",
        recipient: "John Doe",
      },
      {
        id: "n3",
        timestamp: "2024-06-01 11:00 AM",
        message: "Welcome message sent to Alice Johnson.",
        type: "Welcome",
        recipient: "Alice Johnson",
      },
    ]
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY_MEMBERS, JSON.stringify(members))
    localStorage.setItem(STORAGE_KEY_SUBSCRIPTIONS, JSON.stringify(subscriptions))
    localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(notificationLog))
  }

  // Save initial/seeded data to localStorage
  saveData()

  // --- UI Elements ---
  const sidebar = document.getElementById("sidebar")
  const menuToggle = document.getElementById("menu-toggle")
  const sidebarMenu = document.getElementById("sidebar-menu")

  const navLinks = document.querySelectorAll(".sidebar-menu a")
  const pages = document.querySelectorAll(".page")

  const dashboardPage = document.getElementById("dashboard-page")
  const membersPage = document.getElementById("members-page")
  const subscriptionsPage = document.getElementById("subscriptions-page")
  const notificationsPage = document.getElementById("notifications-page")

  const totalMembersEl = document.getElementById("total-members")
  const activeSubscriptionsEl = document.getElementById("active-subscriptions")
  const upcomingRenewalsEl = document.getElementById("upcoming-renewals")
  const totalRevenueEl = document.getElementById("total-revenue")
  const membersByPlanList = document.getElementById("members-by-plan-list")
  const paymentStatusBreakdownList = document.getElementById("payment-status-breakdown-list")

  const addMemberBtn = document.getElementById("add-member-btn")
  const memberSearchInput = document.getElementById("member-search-input")
  const membersTableBody = document.querySelector("#members-table tbody")

  const subscriptionsTableBody = document.querySelector("#subscriptions-table tbody")

  const notificationsTableBody = document.querySelector("#notifications-table tbody")

  const memberFormDialog = document.getElementById("member-form-dialog")
  const memberFormTitle = document.getElementById("member-form-title")
  const memberForm = document.getElementById("member-form")
  const memberIdInput = document.getElementById("member-id")
  const memberNameInput = document.getElementById("member-name")
  const memberEmailInput = document.getElementById("member-email")
  const memberPhoneInput = document.getElementById("member-phone")
  const memberPlanInput = document.getElementById("member-plan")
  const memberFeeAmountInput = document.getElementById("member-fee-amount") // New Fee Amount Input
  const memberStartDateInput = document.getElementById("member-start-date")
  const memberEndDateInput = document.getElementById("member-end-date")
  const memberPaymentStatusInput = document.getElementById("member-payment-status")
  const cancelMemberFormBtn = document.getElementById("cancel-member-form")

  const deleteMemberDialog = document.getElementById("delete-member-dialog")
  const deleteMemberNameEl = document.getElementById("delete-member-name")
  const cancelDeleteMemberBtn = document.getElementById("cancel-delete-member")
  const confirmDeleteMemberBtn = document.getElementById("confirm-delete-member")

  let currentMemberIdToDelete = null

  // --- Mobile Menu Toggle ---
  menuToggle.addEventListener("click", () => {
    sidebarMenu.classList.toggle("active")
  })

  // --- Navigation Logic ---
  function showPage(pageId) {
    pages.forEach((page) => {
      page.classList.remove("active")
    })
    document.getElementById(pageId).classList.add("active")

    navLinks.forEach((link) => {
      link.classList.remove("active")
    })
    document.getElementById(`nav-${pageId.replace("-page", "")}`).classList.add("active")

    // Close mobile menu after selection
    if (window.innerWidth <= 768) {
      sidebarMenu.classList.remove("active")
    }

    // Update content based on the page
    if (pageId === "dashboard-page") {
      renderDashboardStats()
    } else if (pageId === "members-page") {
      renderMembersTable()
    } else if (pageId === "subscriptions-page") {
      renderSubscriptionsTable()
    } else if (pageId === "notifications-page") {
      renderNotificationLog()
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault()
      const pageId = e.target.id.replace("nav-", "") + "-page"
      showPage(pageId)
    })
  })

  // --- Dashboard Page Logic ---
  function renderDashboardStats() {
    const totalMembers = members.length
    const activeSubscriptions = subscriptions.filter((s) => s.status === "Active").length
    const upcomingRenewals = subscriptions.filter(
      (s) => s.paymentStatus === "Due" || s.paymentStatus === "Overdue",
    ).length
    const totalRevenue = subscriptions.filter((s) => s.paymentStatus === "Paid").reduce((sum, s) => sum + s.amount, 0)

    totalMembersEl.textContent = totalMembers
    activeSubscriptionsEl.textContent = activeSubscriptions
    upcomingRenewalsEl.textContent = upcomingRenewals
    totalRevenueEl.textContent = `₹${totalRevenue.toLocaleString()}`

    // Members by Plan
    const membersByPlan = members.reduce((acc, member) => {
      acc[member.membershipPlan] = (acc[member.membershipPlan] || 0) + 1
      return acc
    }, {})
    membersByPlanList.innerHTML = Object.entries(membersByPlan)
      .map(([plan, count]) => `<li>${plan} <span>${count}</span></li>`)
      .join("")

    // Payment Status Breakdown
    const paymentStatusBreakdown = members.reduce((acc, member) => {
      acc[member.paymentStatus] = (acc[member.paymentStatus] || 0) + 1
      return acc
    }, {})
    paymentStatusBreakdownList.innerHTML = Object.entries(paymentStatusBreakdown)
      .map(([status, count]) => `<li>${status} <span>${count}</span></li>`)
      .join("")
  }

  // --- Members Page Logic ---
  function renderMembersTable(filterTerm = "") {
    membersTableBody.innerHTML = "" // Clear existing rows
    // Sort members to show newest first (assuming higher ID means newer)
    const sortedMembers = [...members].sort((a, b) => {
      const idA = Number.parseInt(a.id.replace("m", ""))
      const idB = Number.parseInt(b.id.replace("m", ""))
      return idB - idA // Descending order
    })

    const filteredMembers = sortedMembers.filter(
      (member) =>
        member.name.toLowerCase().includes(filterTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(filterTerm.toLowerCase()) ||
        member.phone.includes(filterTerm),
    )

    if (filteredMembers.length === 0) {
      membersTableBody.innerHTML = `<tr><td colspan="9" class="text-center text-muted-foreground py-4">No members found.</td></tr>`
      return
    }

    filteredMembers.forEach((member) => {
      const row = membersTableBody.insertRow()
      row.innerHTML = `
                <td>${member.name}</td>
                <td>${member.email}</td>
                <td>${member.phone}</td>
                <td>${member.membershipPlan}</td>
                <td>${member.startDate}</td>
                <td>${member.endDate}</td>
                <td><span class="status-badge status-${member.paymentStatus.toLowerCase()}">${member.paymentStatus}</span></td>
                <td>${member.lastNotified || "N/A"}</td>
                <td>
                    <div class="actions-menu">
                        <button class="btn-icon edit-member-btn" data-id="${member.id}" title="Edit Member">✏️</button>
                        <div class="dropdown">
                            <button class="btn-icon dropdown-toggle" title="More Actions">⋮</button>
                            <div class="dropdown-content">
                                <a href="#" class="send-whatsapp-btn" data-id="${member.id}" data-type="Payment Reminder">Send Payment Reminder</a>
                                <a href="#" class="send-whatsapp-btn" data-id="${member.id}" data-type="Subscription Expiry">Send Expiry Reminder</a>
                                <a href="#" class="send-whatsapp-btn" data-id="${member.id}" data-type="Welcome">Send Welcome Message</a>
                            </div>
                        </div>
                        <button class="btn-icon delete-member-btn" data-id="${member.id}" title="Delete Member">🗑️</button>
                    </div>
                </td>
            `
    })

    addMemberTableEventListeners()
  }

  function addMemberTableEventListeners() {
    document.querySelectorAll(".edit-member-btn").forEach((button) => {
      button.onclick = (e) => {
        const memberId = e.target.dataset.id
        const member = members.find((m) => m.id === memberId)
        if (member) {
          openMemberForm(member)
        }
      }
    })

    document.querySelectorAll(".delete-member-btn").forEach((button) => {
      button.onclick = (e) => {
        const memberId = e.target.dataset.id
        const member = members.find((m) => m.id === memberId)
        if (member) {
          openDeleteMemberDialog(member)
        }
      }
    })

    document.querySelectorAll(".send-whatsapp-btn").forEach((button) => {
      button.onclick = (e) => {
        e.preventDefault()
        const memberId = e.target.dataset.id
        const notificationType = e.target.dataset.type
        const member = members.find((m) => m.id === memberId)
        if (member) {
          sendWhatsAppNotification(member, notificationType)
        }
        // Close dropdown after click
        e.target.closest(".dropdown-content").classList.remove("show")
      }
    })

    // Dropdown toggle logic
    document.querySelectorAll(".dropdown-toggle").forEach((button) => {
      button.onclick = (e) => {
        e.stopPropagation() // Prevent closing immediately
        // Close other open dropdowns
        document.querySelectorAll(".dropdown-content.show").forEach((openDropdown) => {
          if (openDropdown !== e.target.nextElementSibling) {
            openDropdown.classList.remove("show")
          }
        })
        e.target.nextElementSibling.classList.toggle("show")
      }
    })

    // Close dropdowns if clicked outside
    window.onclick = (event) => {
      if (!event.target.matches(".dropdown-toggle")) {
        const dropdowns = document.getElementsByClassName("dropdown-content")
        for (let i = 0; i < dropdowns.length; i++) {
          const openDropdown = dropdowns[i]
          if (openDropdown.classList.contains("show")) {
            openDropdown.classList.remove("show")
          }
        }
      }
    }
  }

  addMemberBtn.addEventListener("click", () => openMemberForm())
  cancelMemberFormBtn.addEventListener("click", () => (memberFormDialog.style.display = "none"))

  // Event listener for membership plan change to auto-calculate end date
  memberPlanInput.addEventListener("change", () => {
    const startDateStr = memberStartDateInput.value
    const selectedPlan = memberPlanInput.value

    if (startDateStr && selectedPlan) {
      const startDate = new Date(startDateStr)
      const endDate = new Date(startDate)

      switch (selectedPlan) {
        case "1 Month":
          endDate.setMonth(endDate.getMonth() + 1)
          break
        case "2 Months":
          endDate.setMonth(endDate.getMonth() + 2)
          break
        case "Basic": // 3 Months
          endDate.setMonth(endDate.getMonth() + 3)
          break
        case "Standard": // 6 Months
          endDate.setMonth(endDate.getMonth() + 6)
          break
        case "Premium": // 1 Year
          endDate.setFullYear(endDate.getFullYear() + 1)
          break
      }
      // Format endDate to YYYY-MM-DD for the input field
      memberEndDateInput.value = endDate.toISOString().split("T")[0]
    }
  })

  memberForm.addEventListener("submit", (e) => {
    e.preventDefault()
    const id = memberIdInput.value
    const newMember = {
      id: id || `m${Date.now()}`,
      name: memberNameInput.value,
      email: memberEmailInput.value,
      phone: memberPhoneInput.value,
      membershipPlan: memberPlanInput.value,
      startDate: memberStartDateInput.value,
      endDate: memberEndDateInput.value,
      paymentStatus: memberPaymentStatusInput.value,
      lastNotified: id ? members.find((m) => m.id === id)?.lastNotified : undefined, // Preserve lastNotified on edit
    }
    const feeAmount = Number.parseFloat(memberFeeAmountInput.value) // Get fee amount from input

    if (id) {
      // Edit existing member
      const index = members.findIndex((m) => m.id === id)
      if (index !== -1) {
        members[index] = newMember
        // Update corresponding subscription if member details changed
        const subIndex = subscriptions.findIndex((s) => s.memberId === newMember.id)
        if (subIndex !== -1) {
          subscriptions[subIndex] = {
            ...subscriptions[subIndex],
            memberName: newMember.name,
            plan: getPlanString(newMember.membershipPlan), // Use getPlanString for plan name
            startDate: newMember.startDate,
            endDate: newMember.endDate,
            amount: feeAmount, // Use the entered fee amount
            paymentStatus: newMember.paymentStatus,
            status: newMember.paymentStatus === "Paid" ? "Active" : "Due", // Or "Expired" based on endDate
          }
        }
        showToast(`Member ${newMember.name} updated successfully!`, "success")
      }
    } else {
      // Add new member
      members.unshift(newMember) // Add to the beginning

      // Create a corresponding subscription for the new member
      const newSubscription = {
        id: `s${Date.now()}`,
        memberId: newMember.id,
        memberName: newMember.name,
        plan: getPlanString(newMember.membershipPlan), // Use getPlanString for plan name
        startDate: newMember.startDate,
        endDate: newMember.endDate,
        status: newMember.paymentStatus === "Paid" ? "Active" : "Due", // Initial status
        amount: feeAmount, // Use the entered fee amount
        paymentStatus: newMember.paymentStatus,
      }
      subscriptions.unshift(newSubscription) // Add to the beginning

      // Also add a welcome notification for new members
      sendWhatsAppNotification(newMember, "Welcome")
      showToast(`New member ${newMember.name} added successfully!`, "success")
    }
    saveData()
    memberFormDialog.style.display = "none"
    renderMembersTable(memberSearchInput.value) // Re-render with current search term
    renderSubscriptionsTable() // Update subscriptions table
    renderDashboardStats() // Update dashboard stats
  })

  memberSearchInput.addEventListener("input", (e) => {
    renderMembersTable(e.target.value)
  })

  function openMemberForm(member = null) {
    memberForm.reset() // Clear form
    if (member) {
      memberFormTitle.textContent = "Edit Member"
      memberIdInput.value = member.id
      memberNameInput.value = member.name
      memberEmailInput.value = member.email
      memberPhoneInput.value = member.phone
      memberPlanInput.value = member.membershipPlan
      // Find associated subscription to get the fee amount
      const associatedSub = subscriptions.find((s) => s.memberId === member.id)
      memberFeeAmountInput.value = associatedSub ? associatedSub.amount : "" // Set fee amount
      memberStartDateInput.value = member.startDate
      memberEndDateInput.value = member.endDate
      memberPaymentStatusInput.value = member.paymentStatus
    } else {
      memberFormTitle.textContent = "Add New Member"
      memberIdInput.value = "" // Clear ID for new member
      memberFeeAmountInput.value = "" // Clear fee amount for new member
      // Set default dates for new member (e.g., today and 1 year from now)
      const today = new Date().toISOString().split("T")[0]
      const oneYearLater = new Date()
      oneYearLater.setFullYear(oneYearLater.getFullYear() + 1)
      memberStartDateInput.value = today
      memberEndDateInput.value = oneYearLater.toISOString().split("T")[0]
      memberPaymentStatusInput.value = "Due" // Default for new member
    }
    memberFormDialog.style.display = "flex"
  }

  function openDeleteMemberDialog(member) {
    currentMemberIdToDelete = member.id
    deleteMemberNameEl.textContent = member.name
    deleteMemberDialog.style.display = "flex"
  }

  cancelDeleteMemberBtn.addEventListener("click", () => {
    deleteMemberDialog.style.display = "none"
    currentMemberIdToDelete = null
  })

  confirmDeleteMemberBtn.addEventListener("click", () => {
    if (currentMemberIdToDelete) {
      members = members.filter((m) => m.id !== currentMemberIdToDelete)
      // Also remove associated subscriptions
      subscriptions = subscriptions.filter((s) => s.memberId !== currentMemberIdToDelete)
      saveData()
      showToast(`Member deleted successfully!`, "success")
      deleteMemberDialog.style.display = "none"
      currentMemberIdToDelete = null
      renderMembersTable(memberSearchInput.value) // Re-render with current search term
      renderSubscriptionsTable() // Update subscriptions table too
      renderDashboardStats() // Update dashboard stats
    }
  })

  // --- Subscriptions Page Logic ---
  function renderSubscriptionsTable() {
    subscriptionsTableBody.innerHTML = "" // Clear existing rows

    if (subscriptions.length === 0) {
      subscriptionsTableBody.innerHTML = `<tr><td colspan="8" class="text-center text-muted-foreground py-4">No subscriptions found.</td></tr>`
      return
    }

    subscriptions.forEach((sub) => {
      const row = subscriptionsTableBody.insertRow()
      row.innerHTML = `
                <td>${sub.memberName}</td>
                <td>${sub.plan}</td>
                <td>${sub.startDate}</td>
                <td>${sub.endDate}</td>
                <td><span class="status-badge status-${sub.status.toLowerCase()}">${sub.status}</span></td>
                <td>₹${sub.amount.toLocaleString()}</td>
                <td><span class="status-badge status-${sub.paymentStatus.toLowerCase()}">${sub.paymentStatus}</span></td>
                <td>
                    <div class="actions-menu">
                        ${sub.paymentStatus !== "Paid" ? `<button class="btn-icon mark-paid-btn" data-id="${sub.id}" title="Mark as Paid">✅</button>` : ""}
                        ${sub.paymentStatus === "Due" || sub.paymentStatus === "Overdue" ? `<button class="btn-icon send-sub-reminder-btn" data-id="${sub.id}" title="Send Reminder">💬</button>` : ""}
                    </div>
                </td>
            `
    })

    document.querySelectorAll(".mark-paid-btn").forEach((button) => {
      button.onclick = (e) => {
        const subId = e.target.dataset.id
        const sub = subscriptions.find((s) => s.id === subId)
        if (sub) {
          markSubscriptionAsPaid(sub)
        }
      }
    })

    document.querySelectorAll(".send-sub-reminder-btn").forEach((button) => {
      button.onclick = (e) => {
        const subId = e.target.dataset.id
        const sub = subscriptions.find((s) => s.id === subId)
        if (sub) {
          const member = members.find((m) => m.id === sub.memberId)
          if (member) {
            sendWhatsAppNotification(member, "Payment Reminder", sub.plan)
          } else {
            showToast("Member not found for this subscription.", "error")
          }
        }
      }
    })
  }

  function markSubscriptionAsPaid(subscription) {
    const index = subscriptions.findIndex((s) => s.id === subscription.id)
    if (index !== -1) {
      subscriptions[index].paymentStatus = "Paid"
      subscriptions[index].status = "Active" // Assuming payment makes it active
      saveData()
      showToast(`Subscription for ${subscription.memberName} marked as Paid!`, "success")
      renderSubscriptionsTable()
      renderDashboardStats() // Update dashboard stats
    }
  }

  // --- Notifications Page Logic ---
  function renderNotificationLog() {
    notificationsTableBody.innerHTML = "" // Clear existing rows

    if (notificationLog.length === 0) {
      notificationsTableBody.innerHTML = `<tr><td colspan="4" class="text-center text-muted-foreground py-4">No notifications sent yet.</td></tr>`
      return
    }

    // Sort notifications to show newest first
    const sortedNotifications = [...notificationLog].sort((a, b) => {
      const dateA = new Date(a.timestamp)
      const dateB = new Date(b.timestamp)
      return dateB.getTime() - dateA.getTime() // Descending order
    })

    sortedNotifications.forEach((entry) => {
      const row = notificationsTableBody.insertRow()
      row.innerHTML = `
                <td>${entry.timestamp}</td>
                <td>${entry.recipient}</td>
                <td>${entry.type}</td>
                <td>${entry.message}</td>
            `
    })
  }

  function sendWhatsAppNotification(member, type, plan = "") {
    let message = ""
    switch (type) {
      case "Payment Reminder":
        message = `Hi ${member.name}, your payment for ${plan || member.membershipPlan} plan is due. Please make the payment soon.`
        break
      case "Subscription Expiry":
        message = `Hi ${member.name}, your ${member.membershipPlan} membership is expiring on ${member.endDate}. Please renew to continue!`
        break
      case "Welcome":
        message = `Welcome to our gym, ${member.name}! We're excited to have you. Your ${member.membershipPlan} plan is active.`
        break
      default:
        message = `Notification for ${member.name} regarding ${type}.`
    }

    // Simulate sending WhatsApp message (in a real app, this would be an API call)
    console.log(`Simulating WhatsApp to ${member.phone}: ${message}`)
    showToast(`WhatsApp ${type} sent to ${member.name}!`, "info")

    // Update member's last notified date
    const memberIndex = members.findIndex((m) => m.id === member.id)
    if (memberIndex !== -1) {
      members[memberIndex].lastNotified = new Date().toLocaleDateString("en-IN")
    }

    // Log the notification
    notificationLog.unshift({
      // Add to the beginning
      id: `n${Date.now()}`,
      timestamp: new Date().toLocaleString("en-IN"),
      message: message,
      type: type,
      recipient: member.name,
    })
    saveData()
    renderNotificationLog() // Update notification log table
    renderMembersTable(memberSearchInput.value) // Update members table to show last notified date
  }

  // --- Utility: Toast Notification ---
  function showToast(message, type = "success") {
    const toastContainer =
      document.getElementById("toast-container") ||
      (() => {
        const div = document.createElement("div")
        div.id = "toast-container"
        document.body.appendChild(div)
        return div
      })()

    const toast = document.createElement("div")
    toast.textContent = message
    toast.classList.add("toast", type)

    toastContainer.appendChild(toast)

    setTimeout(() => {
      toast.classList.add("show")
    }, 10)

    setTimeout(() => {
      toast.classList.remove("show")
      toast.addEventListener("transitionend", () => toast.remove())
    }, 3000)
  }

  // --- Initial Render ---
  showPage("dashboard-page") // Start on the dashboard page
})
