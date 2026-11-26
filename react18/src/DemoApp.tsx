import React, { useRef } from 'react'
import {
  EventInput,
  EventApi,
  DateSelectInfo,
  EventClickInfo,
  EventDisplayInfo,
  CalendarRef,
} from '@fullcalendar/react'
import FullCalendar from '@fullcalendar/react'
import themePlugin from '@fullcalendar/react/themes/classic'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import { FULL_EVENT_DATA } from './events_data'

import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import '@fullcalendar/react/themes/classic/palette.css'

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

import { GAMES, STORES } from './event-utils'
import { FormControl, InputLabel } from '@mui/material'

interface DemoAppState {
  weekendsVisible: boolean
  isModalOpen: boolean
  selectedEvent: EventInput,
  filterSelect: {
    stores: string[]
    games: string[]
  }
}

interface EventSelection {
  events: EventInput[]
}

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

export default class DemoApp extends React.Component<{}, DemoAppState> {

  state: DemoAppState = {
    weekendsVisible: true,
    selectedEvent: FULL_EVENT_DATA[0],
    isModalOpen: false,
    filterSelect: {
      stores: [],
      games: [],
    }
  }

  events: EventSelection = {
    events: [...FULL_EVENT_DATA]
  }

  calendarRef = React.createRef<CalendarRef>();

  reloadCalendar = () => {
    const calendarApi = this.calendarRef.current.getApi();
    //console.log(calendarApi)
    calendarApi.removeAllEvents();
    calendarApi.addEventSource(this.events.events)
  }

  renderValue = (value: string[]) => {
    return value.join(", ");
  }


  render() {

    return (
      <div className='demo-app'>
        {this.renderSidebar()}
        {this.renderModal()}
        <div className='demo-app-main'>
          <FullCalendar
            ref={this.calendarRef}
            plugins={[themePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin]}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            initialView='dayGridMonth'
            editable={false}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            events={this.events} // alternatively, use the `events` setting to fetch from a feed
            eventContent={renderEventContent} // custom render function
            eventClick={this.handleEventClick}
          />
        </div>
      </div>
    )
  }

  renderModal() {
    return (
      <div className='modal-popup'>
        <div>
      <Modal
        open={this.state.isModalOpen}
        onClose={() => {}}
        onClick={() => {this.setState({isModalOpen: false})}}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            {this.state.selectedEvent.title}
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2, whiteSpace: "pre-line" }}>
            <b>Start Time:</b>  {this.state.selectedEvent.start.toString()}
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2, whiteSpace: "pre-line" }}>
            <b>Store:</b>  {this.state.selectedEvent.store.name}
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2, whiteSpace: "pre-line" }}>
            <b>Game:</b>  {this.state.selectedEvent.game.name}
          </Typography>
        </Box>
      </Modal>
    </div>
      </div>
    )
  }

  renderSidebar() {
    return (
      <div className='demo-app-sidebar'>
        <div className='demo-app-sidebar-section'>
          <h2>Filters</h2>
          <div>
            <h3>Store</h3>
            <FormControl fullWidth>
              <InputLabel id="Store Label">Store</InputLabel>
              <Select multiple renderValue={this.renderValue} defaultValue={[]} onChange={this.handleStoreFilterChange}>
                {STORES.map((store) => (
                  <MenuItem key={store.name} value={store.name}>
                  {store.name}
                </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
          <div>
            <h3>Game</h3>
            <FormControl fullWidth>
              <InputLabel id="Game Label">Game</InputLabel>
              <Select multiple renderValue={this.renderValue} defaultValue={[]} onChange={this.handleGameFilterChange}>
                {GAMES.map((game) => (
                  <MenuItem key={game.name} value={game.name}>
                  {game.name}
                </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
        </div>
      </div>
    )
  }

  handleStoreFilterChange = (event: React.ChangeEvent<{value: unknown}>) => {
    this.handleFilterChange(event, "stores")
  }

  handleGameFilterChange = (event: React.ChangeEvent<{value: unknown}>) => {
    this.handleFilterChange(event, "games")
  }

  handleFilterChange = (event: React.ChangeEvent<{value: unknown}>, filterType: string) => {
    let rawFilters = event.target.value as string[];
    console.log(rawFilters)

    const filterSelection = {
        ...this.state.filterSelect,
        [filterType]: rawFilters
    };

    this.state.filterSelect = filterSelection;
    this.applyFilter();
}

  areFiltersCleared = () => {
    // TODO: Improve this to map automatically
    let totalLength = this.state.filterSelect.stores.length + this.state.filterSelect.games.length;
    return totalLength === 0;
  }

  applyFilter = () => {
    if (this.areFiltersCleared()) {
      this.events.events = FULL_EVENT_DATA
    } else {
      let filteredEvents = FULL_EVENT_DATA
      if(this.state.filterSelect.stores.length > 0) {
        filteredEvents = filteredEvents.filter((event) => { return this.state.filterSelect.stores.includes(event.store?.name)})
      }
      if(this.state.filterSelect.games.length > 0) {
        filteredEvents = filteredEvents.filter((event) => { return this.state.filterSelect.games.includes(event.game?.name)})
      }

      this.events.events = filteredEvents
    }

    this.reloadCalendar();
  }

  parseEvent = (clickInfo: EventClickInfo) => {
      let event = {
        title : clickInfo.event._def.title,
        start: clickInfo.event._instance.range.start,
        store: clickInfo.event._def.extendedProps.store,
        game: clickInfo.event._def.extendedProps.game
      }
      return event
  }

  handleEventClick = (clickInfo: EventClickInfo) => {
    let eventInfo = this.parseEvent(clickInfo)
    this.setState({
      isModalOpen: true,
      selectedEvent: eventInfo
    })
  }

}

function renderEventContent(info: EventDisplayInfo) {
  return (
    <>
      <b>{info.timeText}</b>
      <i>{info.event.title}</i>
    </>
  )
}
