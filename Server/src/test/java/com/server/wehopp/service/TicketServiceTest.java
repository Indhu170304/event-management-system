package com.server.wehopp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.server.wehopp.entity.Event;
import com.server.wehopp.entity.Ticket;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.EventRepository;
import com.server.wehopp.repository.TicketRepository;
import com.server.wehopp.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;

@ExtendWith(MockitoExtension.class)
public class TicketServiceTest {
    
    @Mock 
    private TicketRepository ticketRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private EventRepository eventRepository;

    @InjectMocks 
    private TicketService ticketService;

    @Captor
    private ArgumentCaptor<Ticket> ticketArgumentCaptor;

    @Captor
    private ArgumentCaptor<List<Ticket>> ticketListCaptor;

    @Captor
    private ArgumentCaptor<Event> eventArgumentCaptor;

    private User sampleUser;
    private Event sampleEvent;
    private Event cancelledEvent;
    private Ticket sampleTicket;
    private Ticket cancelledTicket;
    private Long sampleUserId = 1L;
    private Long sampleEventId = 10L;
    private Long cancelledEventId = 11L;
    private Long sampleTicketId = 100L;
    private Long cancelledTicketId = 101L;


    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(sampleUserId);
        sampleUser.setEmail("user@example.com");

        sampleEvent = new Event();
        sampleEvent.setId(sampleEventId);
        sampleEvent.setEventName("Active Event");
        sampleEvent.setTicketsSold(5);
        sampleEvent.setAvailableTickets(100); 
        sampleEvent.setStatus("ACTIVE"); 

        cancelledEvent = new Event();
        cancelledEvent.setId(cancelledEventId);
        cancelledEvent.setEventName("Cancelled Event");
        cancelledEvent.setTicketsSold(2);
        cancelledEvent.setAvailableTickets(50);
        cancelledEvent.setStatus("CANCELLED"); 

        sampleTicket = new Ticket();
        sampleTicket.setId(sampleTicketId);
        sampleTicket.setUser(sampleUser);
        sampleTicket.setEvent(sampleEvent);
        sampleTicket.setStatus("Confirmed");
        sampleTicket.setBookingDate(Instant.now().minusSeconds(100));

        cancelledTicket = new Ticket();
        cancelledTicket.setId(cancelledTicketId);
        cancelledTicket.setUser(sampleUser);
        cancelledTicket.setEvent(sampleEvent); 
        cancelledTicket.setStatus("Cancelled"); 
        cancelledTicket.setBookingDate(Instant.now().minusSeconds(200));
    }

    @Nested
    @DisplayName("createTicket Tests")
    class CreateTicketTests {

        @Test
        void bookTickets_Success_MultipleTickets() {
            int quantity = 3;
            int initialSoldCount = sampleEvent.getTicketsSold();

            when(userRepository.findById(sampleUserId)).thenReturn(Optional.of(sampleUser));
            when(eventRepository.findById(sampleEventId)).thenReturn(Optional.of(sampleEvent));

            when(ticketRepository.saveAll(anyList())).thenAnswer(invocation -> {
                List<Ticket> ticketToSave = invocation.getArgument(0);
                return ticketToSave;
            });
             when(eventRepository.save(any(Event.class))).thenAnswer(invocation -> invocation.getArgument(0));

            List<Ticket> createdTickets = ticketService.createTicket(sampleUserId, sampleEventId, quantity);

            assertNotNull(createdTickets);
            assertEquals(quantity, createdTickets.size());

            verify(ticketRepository).saveAll(ticketListCaptor.capture());
            List<Ticket> capturedTicketList = ticketListCaptor.getValue();
            assertEquals(quantity, capturedTicketList.size());
            assertEquals(sampleUser, capturedTicketList.get(0).getUser());
            assertEquals("Confirmed", capturedTicketList.get(0).getStatus());

            verify(eventRepository).save(eventArgumentCaptor.capture());
            Event capturedEvent = eventArgumentCaptor.getValue();
            assertEquals(initialSoldCount + quantity, capturedEvent.getTicketsSold());
        }

        @Test
        void bookTickets_Success_NullQuantityDefaultsToOne()
        {
            int quantity = 1; 
            int initialSoldCount = sampleEvent.getTicketsSold();

            when(userRepository.findById(sampleUserId)).thenReturn(Optional.of(sampleUser));
            when(eventRepository.findById(sampleEventId)).thenReturn(Optional.of(sampleEvent));
            when(eventRepository.save(any(Event.class))).thenAnswer(invocation -> invocation.getArgument(0));
            when(ticketRepository.saveAll(anyList())).thenAnswer(invocation -> invocation.getArgument(0));

            List<Ticket> createdTickets = ticketService.createTicket(sampleUserId, sampleEventId, null);

            assertNotNull(createdTickets);
            assertEquals(quantity, createdTickets.size());

            verify(ticketRepository).saveAll(ticketListCaptor.capture());
            assertEquals(1, ticketListCaptor.getValue().size());

            verify(eventRepository).save(eventArgumentCaptor.capture());
            assertEquals(initialSoldCount + quantity, eventArgumentCaptor.getValue().getTicketsSold());
        }

        @Test
        void bookTickets_UserNotFound_ThrowsException() {
            when(userRepository.findById(sampleUserId)).thenReturn(Optional.empty());

            EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, () -> {
                ticketService.createTicket(sampleUserId, sampleEventId, 2);
            });
   
            assertEquals("User not found", exception.getMessage());
            verify(ticketRepository, never()).saveAll(anyList());
        }

        @Test
        void bookTickets_EventNotFound_ThrowsException() {
            when(userRepository.findById(sampleUserId)).thenReturn(Optional.of(sampleUser));
            when(eventRepository.findById(sampleEventId)).thenReturn(Optional.empty());

            EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, () -> {
                ticketService.createTicket(sampleUserId, sampleEventId, 2);
            });
  
            assertEquals("Event not found", exception.getMessage());
            verify(ticketRepository, never()).saveAll(anyList());
        }
    }

    @Nested
    @DisplayName("cancelTicket Tests")
    class CancelTicketTests {

        @Test
        void cancelTicket_Success() {
  
            int initialSoldCount = sampleEvent.getTicketsSold();
            when(ticketRepository.findById(sampleTicketId)).thenReturn(Optional.of(sampleTicket)); 
            when(eventRepository.save(any(Event.class))).thenAnswer(invocation -> invocation.getArgument(0));
            when(ticketRepository.save(any(Ticket.class))).thenAnswer(invocation -> invocation.getArgument(0));

            Ticket resultTicket = ticketService.cancelTicket(sampleTicketId, sampleUserId);

            assertNotNull(resultTicket);
            assertEquals("Cancelled", resultTicket.getStatus());

            verify(ticketRepository).findById(sampleTicketId);
            verify(eventRepository).save(eventArgumentCaptor.capture());
            verify(ticketRepository).save(ticketArgumentCaptor.capture());

            Event capturedEvent = eventArgumentCaptor.getValue();
            assertEquals(initialSoldCount -1, capturedEvent.getTicketsSold());

   
            Ticket capturedTicket = ticketArgumentCaptor.getValue();
            assertEquals("Cancelled", capturedTicket.getStatus());
        }

        @Test
        void cancelTicket_TicketNotFound_ThrowsException() {

            when(ticketRepository.findById(sampleTicketId)).thenReturn(Optional.empty());

            EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, () -> {
                ticketService.cancelTicket(sampleTicketId, sampleUserId);
            });

            assertEquals("Ticket not found", exception.getMessage());
            verify(ticketRepository).findById(sampleTicketId);
            verify(eventRepository, never()).save(any(Event.class));
            verify(ticketRepository, never()).save(any(Ticket.class));
        }

        @Test
        void cancelTicket_UnauthorizedUser_ThrowsException() {

            Long unauthorizedUserId = 99L;
            when(ticketRepository.findById(sampleTicketId)).thenReturn(Optional.of(sampleTicket));

            SecurityException exception = assertThrows(SecurityException.class, () -> {

                ticketService.cancelTicket(sampleTicketId, unauthorizedUserId);
            });

            assertEquals("User is not authorized to cancel this ticket.", exception.getMessage());
            verify(ticketRepository).findById(sampleTicketId);
            verify(eventRepository, never()).save(any(Event.class));
            verify(ticketRepository, never()).save(any(Ticket.class));
        }

        @Test
        void cancelTicket_AlreadyCancelled_ReturnsTicketUnchanged() {
            
            when(ticketRepository.findById(cancelledTicketId)).thenReturn(Optional.of(cancelledTicket)); // Use the already cancelled ticket

            Ticket resultTicket = ticketService.cancelTicket(cancelledTicketId, sampleUserId);

            assertNotNull(resultTicket);
            assertEquals("Cancelled", resultTicket.getStatus());

            verify(ticketRepository).findById(cancelledTicketId);
            verify(eventRepository, never()).save(any(Event.class));
            verify(ticketRepository, never()).save(any(Ticket.class));
        }
         @Test
        @DisplayName("Should decrement event ticketsSold correctly, not going below zero")
        void cancelTicket_DecrementsTicketsSoldCorrectly() {

            sampleEvent.setTicketsSold(0); 
            when(ticketRepository.findById(sampleTicketId)).thenReturn(Optional.of(sampleTicket));
            when(eventRepository.save(any(Event.class))).thenAnswer(invocation -> invocation.getArgument(0));
            when(ticketRepository.save(any(Ticket.class))).thenAnswer(invocation -> invocation.getArgument(0));


            ticketService.cancelTicket(sampleTicketId, sampleUserId);

 
            verify(eventRepository).save(eventArgumentCaptor.capture());
            Event capturedEvent = eventArgumentCaptor.getValue();
            assertEquals(0, capturedEvent.getTicketsSold());
        }
    }

    @Nested
    @DisplayName("getTicketsByUserId Tests")
    class GetTicketsByUserIdTests {
        @Test
        void getTicketsByUserId_Success() {

            List<Ticket> tickets = List.of(sampleTicket, cancelledTicket);
            when(ticketRepository.findByUserId(sampleUserId)).thenReturn(tickets);

            List<Ticket> result = ticketService.getTicketsByUserId(sampleUserId);

            assertEquals(tickets, result);
            verify(ticketRepository).findByUserId(sampleUserId);
        }
    }

    @Nested
    @DisplayName("getTicketsByUserAndEventAndStatus Tests")
    class GetTicketsByUserAndEventAndStatusTests {
        @Test
        void getTicketsByUserAndEventAndStatus_Success() {

            List<Ticket> tickets = List.of(sampleTicket); 
            String status = "Confirmed";
            when(ticketRepository.findByUserIdAndEventIdAndStatus(sampleUserId, sampleEventId, status)).thenReturn(tickets);

            List<Ticket> result = ticketService.getTicketsByUserAndEventAndStatus(sampleUserId, sampleEventId, status);

            assertEquals(tickets, result);
            verify(ticketRepository).findByUserIdAndEventIdAndStatus(sampleUserId, sampleEventId, status);
        }
    }

}
